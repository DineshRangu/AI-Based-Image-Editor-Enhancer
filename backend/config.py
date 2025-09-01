"""
Configuration settings for SDXL Web UI
"""

import os
from typing import Optional

class Config:
    # Server settings
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    
    # Model settings
    SDXL_MODEL_ID: str = os.getenv("SDXL_MODEL_ID", "stabilityai/stable-diffusion-xl-base-1.0")
    UPSCALER_MODEL_PATH: str = os.getenv("UPSCALER_MODEL_PATH", "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth")
    
    # Generation defaults
    DEFAULT_WIDTH: int = int(os.getenv("DEFAULT_WIDTH", "1024"))
    DEFAULT_HEIGHT: int = int(os.getenv("DEFAULT_HEIGHT", "1024"))
    DEFAULT_STEPS: int = int(os.getenv("DEFAULT_STEPS", "20"))
    DEFAULT_GUIDANCE_SCALE: float = float(os.getenv("DEFAULT_GUIDANCE_SCALE", "7.5"))
    
    # GPU settings
    CUDA_VISIBLE_DEVICES: Optional[str] = os.getenv("CUDA_VISIBLE_DEVICES")
    USE_HALF_PRECISION: bool = os.getenv("USE_HALF_PRECISION", "true").lower() == "true"
    
    # Memory optimization
    ENABLE_ATTENTION_SLICING: bool = os.getenv("ENABLE_ATTENTION_SLICING", "true").lower() == "true"
    ENABLE_VAE_SLICING: bool = os.getenv("ENABLE_VAE_SLICING", "true").lower() == "true"
    
    # File upload settings
    MAX_FILE_SIZE: int = int(os.getenv("MAX_FILE_SIZE", "50")) * 1024 * 1024  # 50MB
    ALLOWED_IMAGE_TYPES: list = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    
    # CORS settings
    CORS_ORIGINS: list = [
        "http://localhost:3000",
        "http://localhost:8000",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8000",
    ]
    
    # Add custom origins from environment
    if os.getenv("CORS_ORIGINS"):
        CORS_ORIGINS.extend(os.getenv("CORS_ORIGINS").split(","))
    
    # Logging
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")
    
    # Cache settings
    MODEL_CACHE_DIR: str = os.getenv("MODEL_CACHE_DIR", ".cache")
    
    @classmethod
    def get_torch_dtype(cls):
        """Get PyTorch data type based on configuration"""
        import torch
        return torch.float16 if cls.USE_HALF_PRECISION else torch.float32
    
    @classmethod
    def validate(cls):
        """Validate configuration settings"""
        errors = []
        
        if cls.DEFAULT_WIDTH < 512 or cls.DEFAULT_WIDTH > 2048:
            errors.append("DEFAULT_WIDTH must be between 512 and 2048")
        
        if cls.DEFAULT_HEIGHT < 512 or cls.DEFAULT_HEIGHT > 2048:
            errors.append("DEFAULT_HEIGHT must be between 512 and 2048")
        
        if cls.DEFAULT_STEPS < 1 or cls.DEFAULT_STEPS > 100:
            errors.append("DEFAULT_STEPS must be between 1 and 100")
        
        if cls.DEFAULT_GUIDANCE_SCALE < 1.0 or cls.DEFAULT_GUIDANCE_SCALE > 20.0:
            errors.append("DEFAULT_GUIDANCE_SCALE must be between 1.0 and 20.0")
        
        if errors:
            raise ValueError(f"Configuration validation failed: {'; '.join(errors)}")
        
        return True
