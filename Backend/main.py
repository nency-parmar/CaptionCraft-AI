from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageOps
import io

app = FastAPI()

# Important for React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "CaptionCraft AI Backend Running 🚀"}

@app.post("/generate-caption/")
async def generate_caption(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded.")

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload a valid image file.")

    try:
        image_bytes = await file.read()
        image = ImageOps.exif_transpose(Image.open(io.BytesIO(image_bytes)))
        image.verify()

        image = Image.open(io.BytesIO(image_bytes))
        image = ImageOps.exif_transpose(image)
        image = image.convert("RGB")

        width, height = image.size
        mode_label = "portrait" if height >= width else "landscape"
        brightness = sum(image.convert("L").getdata()) / (width * height)

        if brightness < 80:
            scene_hint = "a moody, low-light scene"
        elif brightness > 180:
            scene_hint = "a bright, vibrant scene"
        else:
            scene_hint = "a balanced, detailed scene"

        captions = [
            f"A {mode_label} image with {width}x{height} resolution and rich visual detail.",
            f"This upload looks like {scene_hint}, perfect for creative caption generation.",
            "A polished image capture with AI-enhanced caption ideas for social sharing."
        ]

        return {"captions": captions}

    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image upload: {exc}") from exc