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
        Analise esta imagem de configurações de sistema (Sobre o PC / System Info). 
        Extraia as especificações técnicas e retorne APENAS um JSON puro (sem markdown) no seguinte formato:
        {
          "brand": "Nome da Marca (ex: Dell, Lenovo, Apple, HP, Acer, Asus, Samsung)",
          "type": "Notebook" ou "Desktop",
          "cpu": "Geração do Processador (ex: Intel 11ª, AMD Ryzen 5000)",
          "ram": número (apenas o valor em GB, ex: 8),
          "year": número (ano provável de lançamento entre 2015 e 2024)
        }
        Se não tiver certeza absoluta de algum campo, tente inferir pelo modelo ou retorne o valor mais provável.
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

# Placeholder para o Algoritmo de Precificação (Próximo passo)
@app.post("/calculate-price")
async def calculate_price(data: dict):
    # Aqui entrará a lógica que vamos construir juntos
    return {"message": "Algoritmo de precificação em breve"}
