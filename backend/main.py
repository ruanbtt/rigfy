from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import google.generativeai as genai
import os
import json
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Rigfy AI Backend")

# Configuração de CORS para permitir que seu frontend acesse o backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Em produção, substitua pela URL do seu frontend no Netlify
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuração do Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-1.5-flash')
else:
    print("WARNING: GEMINI_API_KEY not found in environment variables.")

@app.get("/")
async def root():
    return {"status": "Rigfy API is running"}

@app.post("/analyze-hardware")
async def analyze_hardware(image: UploadFile = File(...)):
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail="Gemini API Key not configured")
    
    try:
        # Lê os bytes da imagem
        image_bytes = await image.read()
        
        prompt = """
        Analise esta imagem de configurações de sistema. 
        Extraia as especificações e retorne APENAS um JSON puro no formato abaixo.
        
        IMPORTANTE: Use EXATAMENTE estes valores para os campos:
        - brand: "Dell", "Lenovo", "HP", "Asus", "Acer", "Apple", "Samsung" ou "Outro"
        - type: "Notebook" ou "Desktop"
        - cpu: "Intel 8ª", "Intel 9ª", "Intel 10ª", "Intel 11ª", "Intel 12ª", "Intel 13ª", "Intel 14ª", 
               "AMD Ryzen 3000", "AMD Ryzen 5000" ou "AMD Ryzen 7000"
        - ram: 4, 8, 16, 32 ou 64
        - year: número (ano provável, ex: 2022)

        JSON:
        {
          "brand": "...",
          "type": "...",
          "cpu": "...",
          "ram": número,
          "year": número
        }
        """

        # Chama o Gemini
        response = model.generate_content([
            prompt,
            {"mime_type": "image/jpeg", "data": image_bytes}
        ])

        # Limpa a resposta para garantir que seja um JSON válido
        cleaned_response = response.text.strip().replace('```json', '').replace('```', '')
        data = json.loads(cleaned_response)
        
        return data

    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/calculate-price")
async def calculate_price(data: dict):
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail="Gemini API Key not configured")
    
    try:
        # Extrai os dados do corpo da requisição
        marca = data.get('marca')
        tipo = data.get('tipo')
        cpu = data.get('cpu_geracao')
        ram = data.get('ram_gb')
        storage = f"{data.get('storage_gb')}GB {data.get('storage_tipo')}"
        ano = data.get('ano_lancamento')
        estado = data.get('estado_conservacao') # 1 a 5
        cidade = data.get('cidade') or "Brasil (Geral)"

        prompt = f"""
        Você é um especialista em precificação de hardware usado no Brasil.
        Calcule o valor justo para o seguinte equipamento:
        - Marca: {marca}
        - Tipo: {tipo}
        - Processador: {cpu}
        - RAM: {ram}GB
        - Armazenamento: {storage}
        - Ano de Lançamento: {ano}
        - Estado de Conservação: {estado}/5 (onde 5 é perfeito e 1 é ruim)
        - Localidade: {cidade}

        Considere a desvalorização tecnológica de 2024 e os preços praticados em OLX e Mercado Livre.
        Retorne APENAS um JSON puro (sem markdown) no formato:
        {{
          "valor_mercado": número (valor justo para venda direta),
          "valor_venda_rapida": número (valor para vender em 24h),
          "valor_revenda": número (valor que um lojista pagaria),
          "analise": "Uma breve explicação do porquê desses valores em português."
        }}
        """

        response = model.generate_content(prompt)
        cleaned_response = response.text.strip().replace('```json', '').replace('```', '')
        result = json.loads(cleaned_response)
        
        return result

    except Exception as e:
        print(f"Pricing Error: {e}")
        raise HTTPException(status_code=500, detail="Erro ao calcular preço")
