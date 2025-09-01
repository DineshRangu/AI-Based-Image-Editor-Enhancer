import os
import io
import base64
from typing import Optional, List
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import torch
from diffusers import StableDiffusionXLPipeline, DPMSolverMultistepScheduler
from PIL import Image
import numpy as np
from realesrgan import RealESRGANer
from basicsr.archs.rrdbnet_arch import RRDBNet
import cv2
from config import Config

app = FastAPI(title="SDXL Web UI", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=Config.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve static files (frontend build)
try:
    app.mount("/", StaticFiles(directory="static", html=True), name="static")
except:
    pass  # Static files not available in development

# Global variables for models
sdxl_pipeline = None
upscaler = None

class TextToImageRequest(BaseModel):
    prompt: str
    negative_prompt: str = ""
    width: int = 1024
    height: int = 1024
    num_inference_steps: int = 20
    guidance_scale: float = 7.5
    seed: Optional[int] = None

class UpscaleRequest(BaseModel):
    scale: int = 4
    face_enhance: bool = False

def load_sdxl_model():
    """Load SDXL model"""
    global sdxl_pipeline
    if sdxl_pipeline is None:
        print("Loading SDXL model...")
        
        # Use DPM++ 2M scheduler for faster inference
        scheduler = DPMSolverMultistepScheduler.from_pretrained(
            Config.SDXL_MODEL_ID, subfolder="scheduler"
        )
        
        sdxl_pipeline = StableDiffusionXLPipeline.from_pretrained(
            Config.SDXL_MODEL_ID,
            scheduler=scheduler,
            torch_dtype=Config.get_torch_dtype(),
            use_safetensors=True,
            variant="fp16" if Config.USE_HALF_PRECISION else None
        )
        
        if torch.cuda.is_available():
            sdxl_pipeline = sdxl_pipeline.to("cuda")
            if Config.ENABLE_ATTENTION_SLICING:
                sdxl_pipeline.enable_attention_slicing()
            if Config.ENABLE_VAE_SLICING:
                sdxl_pipeline.enable_vae_slicing()
        
        print("SDXL model loaded successfully!")

def load_upscaler():
    """Load Real-ESRGAN upscaler"""
    global upscaler
    if upscaler is None:
        print("Loading upscaler model...")
        model = RRDBNet(num_in_feat=3, num_out_feat=3, num_feat=64, num_block=23, num_grow_ch=32, scale=4)
        upscaler = RealESRGANer(
            scale=4,
            model_path=Config.UPSCALER_MODEL_PATH,
            model=model,
            tile=0,
            tile_pad=10,
            pre_pad=0,
            half=Config.USE_HALF_PRECISION
        )
        print("Upscaler model loaded successfully!")

@app.on_event("startup")
async def startup_event():
    """Initialize models on startup"""
    try:
        Config.validate()
        print("Configuration validated successfully")
    except ValueError as e:
        print(f"Configuration error: {e}")
        return
    
    load_sdxl_model()
    load_upscaler()

@app.get("/")
async def root():
    return {"message": "SDXL Web UI API"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "models_loaded": {
        "sdxl": sdxl_pipeline is not None,
        "upscaler": upscaler is not None
    }}

@app.post("/generate")
async def generate_image(request: TextToImageRequest):
    """Generate image from text prompt"""
    try:
        if sdxl_pipeline is None:
            raise HTTPException(status_code=500, detail="SDXL model not loaded")
        
        # Set seed if provided
        if request.seed is not None:
            torch.manual_seed(request.seed)
        
        # Generate image
        result = sdxl_pipeline(
            prompt=request.prompt,
            negative_prompt=request.negative_prompt,
            width=request.width,
            height=request.height,
            num_inference_steps=request.num_inference_steps,
            guidance_scale=request.guidance_scale,
            generator=torch.Generator(device="cuda" if torch.cuda.is_available() else "cpu").manual_seed(request.seed) if request.seed else None
        )
        
        # Convert to base64
        image = result.images[0]
        buffered = io.BytesIO()
        image.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode()
        
        return {
            "image": img_str,
            "seed": request.seed,
            "prompt": request.prompt,
            "negative_prompt": request.negative_prompt
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/upscale")
async def upscale_image(
    file: UploadFile = File(...),
    scale: int = Form(4),
    face_enhance: bool = Form(False)
):
    """Upscale uploaded image"""
    try:
        if upscaler is None:
            raise HTTPException(status_code=500, detail="Upscaler model not loaded")
        
        # Read and validate image
        if not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")
        
        # Read image
        image_data = await file.read()
        image = Image.open(io.BytesIO(image_data))
        
        # Convert to numpy array
        img_array = np.array(image)
        
        # Upscale
        output, _ = upscaler.enhance(img_array, outscale=scale)
        
        # Convert back to PIL Image
        output_image = Image.fromarray(output)
        
        # Convert to base64
        buffered = io.BytesIO()
        output_image.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode()
        
        return {
            "image": img_str,
            "original_size": image.size,
            "upscaled_size": output_image.size,
            "scale": scale
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate-and-upscale")
async def generate_and_upscale(request: TextToImageRequest, scale: int = 4):
    """Generate image and upscale it in one request"""
    try:
        # First generate the image
        generation_result = await generate_image(request)
        
        # Convert base64 back to image for upscaling
        img_data = base64.b64decode(generation_result["image"])
        image = Image.open(io.BytesIO(img_data))
        img_array = np.array(image)
        
        # Upscale
        output, _ = upscaler.enhance(img_array, outscale=scale)
        output_image = Image.fromarray(output)
        
        # Convert to base64
        buffered = io.BytesIO()
        output_image.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode()
        
        return {
            "original_image": generation_result["image"],
            "upscaled_image": img_str,
            "original_size": image.size,
            "upscaled_size": output_image.size,
            "scale": scale,
            "seed": generation_result["seed"],
            "prompt": generation_result["prompt"]
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=Config.HOST, port=Config.PORT)
