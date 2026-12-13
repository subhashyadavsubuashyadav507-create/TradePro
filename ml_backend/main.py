
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from api.routes import router

load_dotenv()

app = FastAPI(title="India Trade Pro AI Agents")

# Static files (only mount when directory exists)
static_dir = Path(__file__).resolve().parent / "static"

if static_dir.is_dir():
    app.mount(
        "/static",
        StaticFiles(directory=str(static_dir)),
        name="static"
    )

# CORS configuration
frontend_url = os.getenv("FRONTEND_URL", "").strip()

allowed_origins = [
    frontend_url,
    "http://localhost:3000",
    "http://localhost:3001",
    "https://trade-pro-indol.vercel.app",
    "https://india-trade-pro-app.vercel.app",
]

allowed_origins = list(set(filter(None, allowed_origins)))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.get("/")
async def root():
    return {
        "message": "India Trade Pro AI Backend is running",
        "status": "running"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "message": "Backend is healthy",
        "service": "India Trade Pro ML Backend"
    }


if __name__ == "__main__":
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "8000"))

    import uvicorn

    uvicorn.run(
        app,
        host=host,
        port=port
    )
