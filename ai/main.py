import cv2
import numpy as np
import imagehash
from PIL import Image
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os
import io

app = FastAPI()

# Load Haar cascades for basic detection
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
smile_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_smile.xml')
eye_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_eye.xml')

class ImageRequest(BaseModel):
    filePath: str

@app.post("/analyze/image")
async def analyze_image(req: ImageRequest):
    if not os.path.exists(req.filePath):
        raise HTTPException(status_code=404, detail="File not found")

    try:
        # Load image via OpenCV
        img = cv2.imread(req.filePath)
        if img is None:
            raise ValueError("Failed to decode image")

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        # 1. Blur Detection (Variance of Laplacian)
        blur_score = cv2.Laplacian(gray, cv2.CV_64F).var()

        # 2. Sharpness Score (Simple proxy via blur + edges)
        edges = cv2.Canny(gray, 100, 200)
        sharpness_score = np.sum(edges) / (gray.shape[0] * gray.shape[1])

        # 3. Face, Smile, Eyes Detection
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))
        face_count = len(faces)
        
        smile_count = 0
        eyes_open_count = 0

        for (x, y, w, h) in faces:
            roi_gray = gray[y:y+h, x:x+w]
            
            # Detect Smiles
            smiles = smile_cascade.detectMultiScale(roi_gray, scaleFactor=1.8, minNeighbors=20)
            if len(smiles) > 0:
                smile_count += 1
                
            # Detect Eyes
            eyes = eye_cascade.detectMultiScale(roi_gray)
            if len(eyes) >= 2:
                eyes_open_count += 2
            elif len(eyes) == 1:
                eyes_open_count += 1

        # 4. Perceptual Hash (for duplicates)
        pil_img = Image.open(req.filePath)
        phash = str(imagehash.phash(pil_img))

        # 5. Calculate overall score (arbitrary weights for demo)
        score = (blur_score * 0.1) + (face_count * 50) + (smile_count * 20) + (eyes_open_count * 10) + (sharpness_score * 100)

        return {
            "blurScore": blur_score,
            "sharpnessScore": sharpness_score,
            "faceCount": face_count,
            "smileCount": smile_count,
            "eyesOpenCount": eyes_open_count,
            "perceptualHash": phash,
            "score": score
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
def health():
    return {"status": "ok"}
