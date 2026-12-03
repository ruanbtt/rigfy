# Rigfy: precificação de hardware usado

O Rigfy é uma plataforma web que estima o preço justo de hardware usado no mercado brasileiro (notebooks, desktops, GPUs, CPUs, memória RAM e armazenamento). Ele nasceu como artefato do TCC em Administração (UFMT/FACC), conduzido com **Design Science Research** (Hevner et al., 2004). A ideia é ser uma "Tabela FIPE" do hardware, para reduzir a assimetria de informação (Akerlof, 1970) entre quem compra e quem vende.

> **Status: protótipo acadêmico em evolução.** O backend funciona de ponta a ponta. O frontend foi reescrito: calculadora com seis categorias ligada à API, resultado transparente e página de metodologia (veja [Estado atual](#estado-atual)).

## Como o Rigfy calcula o preço

O Rigfy é composto por um site (Netlify), uma API (Railway) e um banco (Supabase). A API calcula o preço com um motor **híbrido**, e uma rotina diária coleta anúncios em segundo plano.

### Visão geral do sistema

```mermaid
flowchart TB
    U["Usuário<br/>site React no Netlify"]
    subgraph RW["API FastAPI no Railway"]
        API["Rotas /price<br/>predict e catalogo"] --> MOTOR["Motor híbrido<br/>pricing_engine.py"]
    end
    DB[("PostgreSQL no Supabase<br/>hardware_benchmarks e anuncios")]
    GEM["Gemini com busca no Google"]
    VAL{{"Validação de saída<br/>validacao_benchmark.py"}}
    subgraph COL["Coleta diária às 03:00"]
        SCH["APScheduler"] --> ZR["ZenRows → Scrapling → regex"]
    end

    U -->|"POST /price/predict<br/>GET /price/catalogo"| API
    MOTOR -.->|"preço, faixa, confiança,<br/>método e fontes"| U
    MOTOR -->|"lê benchmarks"| DB
    MOTOR -->|"item fora do catálogo"| GEM
    GEM --> VAL
    VAL -->|"grava só se aprovado"| DB
    ZR -->|"salva anúncios"| DB
```

### Como o motor escolhe o preço

O motor (`backend/app/services/pricing_engine.py`) usa em cascata até quatro fontes. A primeira que tiver base real encerra o processo, e o resultado informa qual foi usada (`metodo`) e com que confiança.

```mermaid
flowchart TD
    A(["Consulta recebida<br/>POST /price/predict"]) --> B{"Item está no<br/>catálogo de benchmarks?"}
    B -- "Sim" --> R1["Preço de referência do catálogo<br/>confiança ALTA"]
    B -- "Não" --> C{"Desktop ou notebook com<br/>base real para CPU e GPU?"}
    C -- "Sim" --> R2["Composição modular<br/>CPU + GPU + RAM + armazenamento + base<br/>confiança ALTA ou MÉDIA"]
    C -- "Não" --> D["Pesquisa assistida por IA<br/>Gemini com busca no Google"]
    D --> E{"A busca no Google<br/>realmente aconteceu?"}
    E -- "Sim" --> V{"Passa na validação<br/>de saída?"}
    E -- "Não, respondeu de memória" --> R6["Estimativa sem busca<br/>confiança BAIXA<br/>fontes não verificadas, não grava"]
    V -- "Sim" --> R3["Grava no catálogo e usa o valor<br/>confiança MÉDIA"]
    V -- "Não" --> F["Não grava<br/>motivo registrado para revisão"]
    D -. "Gemini indisponível" .-> G
    F --> G{"Existe modelo<br/>Random Forest?"}
    G -- "Sim" --> R4["Estimativa do Random Forest<br/>confiança BAIXA"]
    G -- "Não" --> R5["Sem base suficiente<br/>preço vazio, nunca inventado"]
    R1 --> H["Ajuste de estado de conservação<br/>+ nota fiscal + garantia"]
    R2 --> H
    R3 --> H
    R4 --> H
    R6 --> H
    H --> S(["Resposta: preço, faixa, confiança,<br/>método e fontes"])
    R5 --> S
```

O ajuste de estado multiplica o valor por: novo 1,10 · seminovo 1,00 · bom 0,90 · desgaste 0,75 · defeito 0,40. Nota fiscal soma 0,03 e garantia soma 0,05 a esse fator.

### Validação das respostas da IA

```mermaid
flowchart LR
    IA["Cotação do Gemini<br/>central, mínimo, máximo"] --> V0{"0. A busca no Google<br/>aconteceu de fato?"}
    V0 -- "Sim" --> V1{"1. Categoria<br/>reconhecida?"}
    V0 -- "Não" --> SB["Sem busca<br/>estimativa rotulada, confiança BAIXA<br/>não grava no catálogo"]
    V1 -- "Sim" --> V2{"2. Preços positivos e<br/>mínimo ≤ central ≤ máximo<br/>faixa de até 3x?"}
    V2 -- "Sim" --> V3{"3. Central dentro da<br/>faixa da categoria?"}
    V3 -- "Sim" --> V4{"4. Entre 0,2x e 6x a<br/>mediana dos cadastrados?"}
    V4 -- "Sim" --> OK["APROVADO<br/>grava em hardware_benchmarks"]
    V1 -- "Não" --> NO
    V2 -- "Não" --> NO
    V3 -- "Não" --> NO
    V4 -- "Não" --> NO["RECUSADO<br/>não entra no catálogo<br/>log + JSONL para revisão"]
```

**Validação de saída do Gemini** (`backend/app/services/validacao_benchmark.py`). Uma cotação só é gravada em `hardware_benchmarks` se a busca no Google tiver realmente acontecido (comprovada pelos metadados de grounding da API, não pelo que o modelo escreve) e se passar por cinco checagens: categoria reconhecida; preços positivos e finitos; mínimo ≤ central ≤ máximo, com faixa de no máximo 3x; preço central dentro da faixa aceitável da categoria; e compatibilidade com os itens já cadastrados da mesma categoria (entre 0,2x e 6x a mediana). Se a busca falhar e o Gemini responder de memória, o motor devolve a estimativa com `metodo: gemini_sem_busca`, confiança `baixa` e fontes "não verificadas", e não grava nada no catálogo. As fontes exibidas vêm sempre da busca, nunca do JSON do modelo. Cotações recusadas não entram no catálogo: o motivo vai para o log e para `backend/logs/validacao_benchmarks/*.jsonl` para revisão manual, e a resposta da API volta como `insuficiente` (`metodo: gemini_em_revisao`).

**Sem valores inventados.** O motor não devolve mais um preço fixo quando não há base. Na composição de desktop, GPU e CPU precisam vir do catálogo ou de uma cotação validada; sem isso, o motor tenta o Random Forest (`metodo: random_forest`, confiança `baixa`) e, se não houver modelo, responde `insuficiente` com preços nulos. Notebooks cuja CPU não está na tabela de bases seguem o mesmo caminho.

A resposta traz `preco_estimado`, `preco_minimo`, `preco_maximo`, `confianca`, `metodo` (qual caminho foi usado) e `fontes`.

### O Random Forest

O modelo Random Forest da primeira fase (118 amostras de treino, 30 de teste, em `backend/app/ml/`) continua no repositório. Hoje ele é a **última fonte do motor híbrido** (confiança baixa) e também a rede de segurança se o motor lançar exceção. Suas métricas foram fracas (R² = 0,027 e MAPE = 138%), e foi isso que motivou a mudança para o motor híbrido. O histórico está em `backend/validation/`.

### O que a coleta de dados faz hoje

A coleta de anúncios preenche a tabela `anuncios` e é agendada pelo APScheduler às 03:00. Ela tem dois modos, escolhidos por `SCRAPER_MODE`:

- **`gemini` (experimental).** O Gemini pesquisa anúncios de hardware usado no Google (OLX e Mercado Livre) e devolve JSON estruturado, no lugar do ZenRows e do parser de HTML. Código em `backend/app/scraper/gemini_scraper.py`. Como o modelo pode inventar itens, cada anúncio só entra se passar por: (1) domínio permitido, (2) preço plausível (R$ 50 a R$ 50.000), (3) URL que não responda 404/410 e (4) deduplicação por ID derivado da URL. Em seguida o extrator por regex preenche CPU, GPU, RAM e armazenamento. Cada consulta e resposta bruta é gravada em `backend/logs/gemini_coleta/*.jsonl` para reprodutibilidade.
- **`zenrows` (padrão até a defesa).** ZenRows (proxy residencial e JS render) → Scrapling (parser) → extrator por regex. Continua no código para comparação, e é o único modo que busca a descrição completa na página do anúncio.

Limites do modo Gemini: o modelo não abre cada página, então a descrição vem do que aparece na busca; o volume por consulta é menor que o de uma página inteira raspada; e os resultados variam entre execuções (por isso o log). A coleta alimenta as rotas `/listings` e `/stats/mercado` e o treino do Random Forest legado. **O motor híbrido atual não lê a tabela `anuncios`.** Os benchmarks vêm de uma carga inicial curada (`scripts/atualizar_benchmarks.py --seed`) e das consultas ao Gemini. Ligar a coleta aos benchmarks (por exemplo, recalcular a mediana por item) é um dos próximos passos.

## Arquitetura

Monorepo com dois serviços:

| Camada | Tecnologia | Onde |
| :--- | :--- | :--- |
| API | Python 3.12, FastAPI, SQLAlchemy 2 async, asyncpg | `backend/app/` |
| Motor de preço | `pricing_engine.py`, `gemini_service.py` (`google-genai`) | `backend/app/services/` |
| Coleta | ZenRows + Scrapling (padrão); Gemini + Google Search (experimental); APScheduler | `backend/app/scraper/`, `backend/app/scheduler/` |
| ML legado | scikit-learn (Random Forest), joblib | `backend/app/ml/` |
| Banco | PostgreSQL (Supabase) | tabelas `anuncios` e `hardware_benchmarks` |
| Frontend | React 19, Vite 6, Tailwind CSS 4, TypeScript (modo estrito) | `frontend/` |
| Deploy | Docker no Railway (API), Netlify (SPA) | `Dockerfile`, `railway.json`, `frontend/netlify.toml` |

### Endpoints

| Método | Rota | Função |
| :--- | :--- | :--- |
| `GET` | `/`, `/health`, `/status` | Status da API, do banco, do modelo e do agendador |
| `POST` | `/price/predict` | Estimativa de preço (motor híbrido). Corpo: `PriceRequest` |
| `GET` | `/price/predict` | Mesma estimativa via query string |
| `GET` | `/listings/`, `/listings/{id}` | Anúncios coletados (paginação e filtros) |
| `GET` | `/stats/mercado` | Estatísticas agregadas por categoria, CPU, RAM e marca |
| `POST` | `/collect/trigger` | Dispara uma coleta em background |

Documentação interativa em `/docs` (Swagger).

## Validação

`backend/scripts/executar_validacao_artigo.py` compara o Rigfy com 25 respondentes humanos (Google Forms) em 13 itens, com teste de Wilcoxon. Resultados em `backend/validation/metricas.md`.

> **Atenção ao interpretar os resultados.** O "Novo Rigfy" aparece com erro de 0% porque os 13 itens de teste usam como "preço real" os **mesmos valores** que foram carregados na tabela de benchmarks. O resultado só mostra que o motor recupera corretamente um valor já cadastrado. Ele **não** mede capacidade de generalizar para itens novos. Uma validação válida precisa de preços de referência independentes da carga inicial (por exemplo, anúncios reais coletados depois). Isso está listado como pendência.

## Estado atual

| Módulo | Situação |
| :--- | :--- |
| API FastAPI e motor híbrido | Funcionando |
| Benchmarks no Supabase (seed e Gemini) | Funcionando; seed com 27 itens |
| Coleta via Gemini + Google Search | Implementada e testada com mocks; ainda não rodada contra a API real. Fora do cálculo de preço |
| Coleta OLX (ZenRows + Scrapling) | Padrão (`SCRAPER_MODE=zenrows`) |
| Random Forest | Legado, só como fallback |
| Deploy da API (Docker/Railway) | Configurado |
| Frontend: calculadora (Desktop, Notebook, GPU, CPU, RAM, armazenamento) → `POST /price/predict` | Funcionando; seletores vêm de `GET /price/catalogo` |
| Frontend: resultado com confiança, método e fontes; erros inline (sem `alert`) | Funcionando |
| Frontend: página `/metodologia` (fontes, fatores, limitações, privacidade) | Funcionando |
| Frontend: testes automatizados | Pendente |
| Autenticação de usuários | Não implementada (o README anterior prometia Supabase Auth) |
| Outros marketplaces (Mercado Livre, Enjoei) | Não implementados |
| Testes automatizados | Inexistentes |

### Pontos conhecidos a corrigir

- `cors_origins` inclui `"*"` junto de `allow_credentials=True`; restringir antes de produção.
- Não há *rate limit* na rota `/price/predict`, e cada item desconhecido pode disparar uma chamada paga ao Gemini.
- A recusa de cotações do Gemini é registrada em arquivo (`backend/logs/`), que some quando o contêiner do Railway reinicia. Uma tabela de revisão no banco resolveria, mas exige mudança de schema.
- A heurística de notebook devolve `total_anuncios_similares: 10` e `confianca: "alta"` fixos, o que não reflete amostras reais.
- Os nomes de modelo Gemini em `gemini_service.py` e `config.py` precisam ser conferidos contra os modelos disponíveis na sua conta.
- `docs/` contém três versões do memorial e várias entregas; o memorial v3 está desatualizado em relação ao código (cita React 18, Vite 5, Tailwind 3 e o Random Forest como motor principal).

## Como executar

Requisitos: Python 3.12+ e Node.js 20+.

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env         # preencha DATABASE_URL e GEMINI_API_KEY (ZENROWS_API_KEY no modo padrão `zenrows`)
python scripts/init_db.py                 # cria as tabelas
python scripts/atualizar_benchmarks.py --seed   # carga inicial de benchmarks
uvicorn app.main:app --reload --port 8000
```

Útil: `python scripts/atualizar_benchmarks.py --item "RTX 4070 12GB" --categoria gpu` consulta o Gemini e grava o benchmark. `--listar` mostra o que há no banco.

Sem `GEMINI_API_KEY`, o motor funciona com benchmarks e composição modular, e só a consulta sob demanda é ignorada.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env         # VITE_API_URL=http://localhost:8000
npm run dev                  # http://localhost:3000
```

### Variáveis de ambiente

| Variável | Onde | Para quê |
| :--- | :--- | :--- |
| `DATABASE_URL` | backend | PostgreSQL (`postgresql+asyncpg://...`) |
| `GEMINI_API_KEY` | backend | Consulta de preços e coleta de anúncios |
| `SCRAPER_MODE` | backend | `zenrows` (padrão) ou `gemini` (experimental) |
| `SCRAPER_GEMINI_ITEMS_PER_QUERY`, `SCRAPER_GEMINI_MAX_QUERIES` | backend | Anúncios por consulta e limite de consultas por execução (controla custo e cota) |
| `ZENROWS_API_KEY` | backend | Modo `zenrows` (padrão) |
| `SCRAPER_*` | backend | Intervalo entre consultas e horário do cron |
| `VITE_API_URL` | frontend | URL base da API |

## Estrutura do repositório

```
backend/
  app/
    api/         rotas (price, listings, stats)
    services/    pricing_engine.py, gemini_service.py
    scraper/     gemini_scraper (padrão), fetcher/parser (ZenRows e Scrapling, legado), extractor (regex), pipeline
    crud/        acesso a dados (anuncio, benchmark)
    models/      tabelas SQLAlchemy
    ml/          Random Forest legado
    scheduler/   job diário de coleta
  scripts/       seed de benchmarks, treino, limpeza, validação
  validation/    métricas e material do experimento com humanos
frontend/        SPA React (Vite + Tailwind 4)
docs/            memorial descritivo e entregas acadêmicas
Dockerfile       imagem da API (Railway)
```

## Histórico de mudanças em relação ao README anterior

- **Motor de preço:** o Random Forest deixou de ser o motor principal e passou a ser fallback. O motor atual é híbrido (benchmarks, composição modular e Gemini com busca na web). Novos arquivos: `pricing_engine.py`, `gemini_service.py`, `crud/benchmark.py`, `models/benchmark.py`.
- **Coleta:** novo modo experimental em que o Gemini com Google Search encontra os anúncios e devolve dados estruturados, com validação anti-alucinação e log de cada consulta (`gemini_scraper.py`). O ZenRows continua como modo padrão até a defesa.
- **Nova tabela `hardware_benchmarks`** e script `atualizar_benchmarks.py` (seed, consulta via Gemini, listagem).
- **Validação com painel humano** (`executar_validacao_artigo.py`, `metricas.md`), substituindo a validação só por hold-out.
- **Deploy:** saiu do Render (`render.yaml` removido) e foi para Railway via `Dockerfile`; o frontend ganhou `netlify.toml`.
- **Frontend:** React 19 / Vite 6 / Tailwind 4; reescrito do zero: seis categorias (máquinas e peças avulsas), seletores alimentados pelo catálogo da API (`GET /price/catalogo`), resultado com confiança, método e fontes, página de metodologia, acessibilidade e aviso de privacidade. Removidos o conteúdo fictício (estatísticas, planos, login) e os campos que a API ignora.
- **Correções de documentação:** não há login nem Supabase Auth no código. O README antigo descrevia ZenRows como a base do projeto e o Random Forest como o motor de preço.

## Licença e autoria

Projeto acadêmico, UFMT/FACC, orientação do Prof. Daniel Max de Sousa Oliveira. Mantido pela organização Krotom.
