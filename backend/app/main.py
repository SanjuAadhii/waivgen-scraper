from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import scraper, admin
from app.database import init_db

app = FastAPI(title="WaivGen Scraper API")

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

@app.on_event("startup")
async def startup():
    init_db()

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

app.include_router(scraper.router, prefix="/api/scraper", tags=["scraper"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])
