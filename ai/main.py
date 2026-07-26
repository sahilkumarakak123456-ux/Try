import cv2
import numpy as np
import imagehash
from PIL import Image
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os
import io
import cv2
import numpy as np
from rembg import remove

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


class EditRequest(BaseModel):
    filePath: str

@app.post("/edit/auto-enhance")
async def auto_enhance(req: EditRequest):
    if not os.path.exists(req.filePath):
        raise HTTPException(status_code=404, detail="File not found")
    try:
        img = cv2.imread(req.filePath)
        # Convert to YUV to equalize brightness only (Y channel)
        img_yuv = cv2.cvtColor(img, cv2.COLOR_BGR2YUV)
        img_yuv[:,:,0] = cv2.equalizeHist(img_yuv[:,:,0])
        enhanced_img = cv2.cvtColor(img_yuv, cv2.COLOR_YUV2BGR)
        
        # Save to temp file
        out_path = req.filePath.replace(".", "_enhanced.")
        cv2.imwrite(out_path, enhanced_img)
        return {"enhancedPath": out_path}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

from typing import List, Dict, Any

class LayoutRequest(BaseModel):
    photos: List[Dict[str, Any]]
    templates: List[Dict[str, Any]]

@app.post("/ai/smart-layout")
async def smart_layout(req: LayoutRequest):
    # Determine aspect ratios for photos
    for photo in req.photos:
        w = photo.get('width', 1)
        h = photo.get('height', 1)
        photo['aspectRatio'] = w / h
        photo['isLandscape'] = w >= h

    # Basic mapping: sort templates by placeholder count matching photo count
    best_template = None
    best_mapping = []

    photo_count = len(req.photos)
    
    # Sort photos by score descending for best placements
    sorted_photos = sorted(req.photos, key=lambda x: x.get('score', 0), reverse=True)

    for template in req.templates:
        placeholders = [l for l in template.get('layers', []) if l.get('isPlaceholder')]
        if len(placeholders) == photo_count:
            # We found a matching template
            best_template = template
            # Match photos to placeholders simply by sequential assignment
            # In a full production engine, this would use Hungarian algorithm over aspect-ratio diffs.
            for idx, ph in enumerate(placeholders):
                assigned_photo = sorted_photos[idx]
                best_mapping.append({
                    'layerId': ph['id'],
                    'photoId': assigned_photo['id'],
                    'photoUrl': assigned_photo['url']
                })
            break

    if not best_template and req.templates:
        # Fallback to first
        best_template = req.templates[0]
        placeholders = [l for l in best_template.get('layers', []) if l.get('isPlaceholder')]
        for idx, ph in enumerate(placeholders):
            if idx < len(sorted_photos):
                assigned_photo = sorted_photos[idx]
                best_mapping.append({
                    'layerId': ph['id'],
                    'photoId': assigned_photo['id'],
                    'photoUrl': assigned_photo['url']
                })

    return {
        "templateId": best_template['id'] if best_template else None,
        "mapping": best_mapping
    }

@app.post("/edit/remove-bg")
async def remove_bg(req: EditRequest):
    if not os.path.exists(req.filePath):
        raise HTTPException(status_code=404, detail="File not found")
    try:
        with open(req.filePath, "rb") as f:
            input_data = f.read()
        subject_data = remove(input_data)
        out_path = req.filePath.replace(".", "_nobg.")
        with open(out_path, "wb") as f:
            f.write(subject_data)
        return {"noBgPath": out_path}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health():
    return {"status": "ok"}
