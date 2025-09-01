#!/usr/bin/env python3
"""
Test script to verify SDXL Web UI setup
"""

import sys
import importlib
import subprocess

def test_import(module_name, package_name=None):
    """Test if a module can be imported"""
    try:
        importlib.import_module(module_name)
        print(f"✅ {package_name or module_name}")
        return True
    except ImportError:
        print(f"❌ {package_name or module_name} - Not installed")
        return False

def test_cuda():
    """Test CUDA availability"""
    try:
        import torch
        if torch.cuda.is_available():
            print(f"✅ CUDA - Available ({torch.cuda.get_device_name(0)})")
            print(f"   GPU Memory: {torch.cuda.get_device_properties(0).total_memory / 1024**3:.1f} GB")
            return True
        else:
            print("⚠️  CUDA - Not available (will use CPU)")
            return False
    except ImportError:
        print("❌ PyTorch - Not installed")
        return False

def test_node():
    """Test Node.js installation"""
    try:
        result = subprocess.run(['node', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✅ Node.js - {result.stdout.strip()}")
            return True
        else:
            print("❌ Node.js - Not working properly")
            return False
    except FileNotFoundError:
        print("❌ Node.js - Not installed")
        return False

def test_npm():
    """Test npm installation"""
    try:
        result = subprocess.run(['npm', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✅ npm - {result.stdout.strip()}")
            return True
        else:
            print("❌ npm - Not working properly")
            return False
    except FileNotFoundError:
        print("❌ npm - Not installed")
        return False

def main():
    print("🔍 Testing SDXL Web UI Setup")
    print("=" * 40)
    
    # Test Python dependencies
    print("\n📦 Python Dependencies:")
    python_deps = [
        ("fastapi", "FastAPI"),
        ("uvicorn", "Uvicorn"),
        ("torch", "PyTorch"),
        ("diffusers", "Diffusers"),
        ("transformers", "Transformers"),
        ("PIL", "Pillow"),
        ("numpy", "NumPy"),
        ("cv2", "OpenCV"),
        ("realesrgan", "Real-ESRGAN"),
    ]
    
    python_ok = all(test_import(module, name) for module, name in python_deps)
    
    # Test CUDA
    print("\n🎮 GPU/CUDA:")
    cuda_ok = test_cuda()
    
    # Test Node.js
    print("\n🟢 Node.js Environment:")
    node_ok = test_node()
    npm_ok = test_npm()
    
    # Summary
    print("\n" + "=" * 40)
    print("📊 Setup Summary:")
    
    if python_ok and node_ok and npm_ok:
        print("✅ All dependencies are installed!")
        
        if cuda_ok:
            print("🚀 Ready to run with GPU acceleration")
        else:
            print("⚠️  Will run on CPU (slower but functional)")
        
        print("\n🎯 Next steps:")
        print("1. Run: ./start_dev.sh (for development)")
        print("2. Or run: docker-compose up --build (for production)")
        
    else:
        print("❌ Some dependencies are missing")
        print("\n🔧 Please install missing dependencies:")
        
        if not python_ok:
            print("- Run: pip install -r requirements.txt")
        
        if not node_ok or not npm_ok:
            print("- Install Node.js from: https://nodejs.org/")
    
    print("\n" + "=" * 40)

if __name__ == "__main__":
    main()
