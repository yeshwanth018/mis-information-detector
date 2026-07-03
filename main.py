from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import shutil, os

app = FastAPI()

# CORS for Chrome Extension access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # You can restrict this to "chrome-extension://<EXT_ID>" later
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- TEXT ANALYSIS ------------------
class TextRequest(BaseModel):
    text: str

@app.post("/analyze/text")
async def analyze_text(req: TextRequest):
    text = req.text.lower()

    # Dummy logic (replace with NLP models later)
    if "resigned" in text or "fake" in text:
        result = "Fake"
        confidence = "90%"
    elif "confirmed" in text or "official" in text:
        result = "Real"
        confidence = "85%"
    else:
        result = "Unverified"
        confidence = "50%"

    return {"label": result, "confidence": confidence}


# ---------------- IMAGE ANALYSIS ------------------
@app.post("/analyze/image")
async def analyze_image(file: UploadFile = File(...)):
    os.makedirs("temp", exist_ok=True)
    path = f"temp/{file.filename}"
    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Placeholder detection
    if "deepfake" in file.filename.lower() or "edited" in file.filename.lower():
        result = "Fake"
    else:
        result = "Unverified"

    return {"label": result, "confidence": "65%"}


# ---------------- VIDEO ANALYSIS ------------------
@app.post("/analyze/video")
async def analyze_video(file: UploadFile = File(...)):
    os.makedirs("temp", exist_ok=True)
    path = f"temp/{file.filename}"
    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Placeholder logic for metadata or tampering (simulate)
    if file.filename.endswith(".mp4"):
        result = "Real"
        confidence = "80%"
    else:
        result = "Unverified"
        confidence = "50%"

    return {"label": result, "confidence": confidence}
