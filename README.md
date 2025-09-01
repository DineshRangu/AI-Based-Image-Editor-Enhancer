# SDXL Web UI

A modern web interface for Stable Diffusion XL with text-to-image generation and AI-powered upscaling capabilities.

## Features

- **Text-to-Image Generation**: Create high-quality images from text prompts using Stable Diffusion XL
- **AI Upscaling**: Upscale images using Real-ESRGAN with 2x, 3x, and 4x scaling options
- **Modern UI**: Beautiful, responsive web interface built with React and Tailwind CSS
- **Real-time Status**: Live connection and model status monitoring
- **Advanced Controls**: Fine-tune generation parameters including seed, steps, guidance scale, and dimensions
- **Drag & Drop**: Easy image upload for upscaling
- **Download Support**: Save generated and upscaled images directly

## System Requirements

- **GPU**: NVIDIA GPU with CUDA support (recommended 8GB+ VRAM)
- **RAM**: 16GB+ system RAM
- **Storage**: 10GB+ free space for models
- **OS**: Linux, Windows, or macOS

## Quick Start

### Option 1: Docker (Recommended)

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd sdxl-webui
   ```

2. **Build and run with Docker Compose**:
   ```bash
   docker-compose up --build
   ```

3. **Access the web UI**:
   Open your browser and go to `http://localhost:8000`

### Option 2: Manual Installation

1. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Start the backend server**:
   ```bash
   python start_backend.py
   ```

3. **Install and start the frontend** (in a new terminal):
   ```bash
   cd frontend
   npm install
   npm start
   ```

4. **Access the web UI**:
   Open your browser and go to `http://localhost:3000`

## API Endpoints

### Text-to-Image Generation
- `POST /generate` - Generate image from text prompt
- `POST /generate-and-upscale` - Generate and upscale in one request

### Image Upscaling
- `POST /upscale` - Upscale uploaded image

### System
- `GET /health` - Check system and model status
- `GET /docs` - Interactive API documentation

## Usage

### Text-to-Image Generation

1. Navigate to the "Text to Image" tab
2. Enter your prompt describing the image you want to generate
3. Optionally add a negative prompt to avoid unwanted elements
4. Adjust advanced settings if needed:
   - **Width/Height**: Image dimensions (512-2048px)
   - **Steps**: Number of denoising steps (1-100)
   - **Guidance Scale**: How closely to follow the prompt (1-20)
   - **Seed**: Random seed for reproducible results
5. Click "Generate Image"
6. Download the result when ready

### Image Upscaling

1. Navigate to the "Upscaler" tab
2. Drag and drop an image or click to select one
3. Choose your desired scale factor (2x, 3x, or 4x)
4. Click "Upscale Image"
5. Compare the original and upscaled versions
6. Download the upscaled image

## Configuration

### Environment Variables

- `CUDA_VISIBLE_DEVICES`: Specify which GPU to use (default: 0)
- `MODEL_CACHE_DIR`: Directory to cache downloaded models

### Model Settings

The application automatically downloads and caches:
- **SDXL Base Model**: `stabilityai/stable-diffusion-xl-base-1.0`
- **Real-ESRGAN**: For image upscaling

## Troubleshooting

### Common Issues

1. **Out of Memory Errors**:
   - Reduce image dimensions
   - Lower the number of inference steps
   - Close other GPU applications

2. **Slow Generation**:
   - Ensure CUDA is properly installed
   - Check GPU utilization
   - Consider using a more powerful GPU

3. **Model Download Issues**:
   - Check internet connection
   - Verify sufficient disk space
   - Try downloading models manually

### Performance Tips

- Use 20-30 inference steps for good quality/speed balance
- 1024x1024 is the optimal resolution for SDXL
- Enable attention slicing for lower VRAM usage
- Use DPM++ 2M scheduler for faster generation

## Development

### Project Structure

```
sdxl-webui/
├── backend/           # FastAPI backend
│   └── main.py       # Main server file
├── frontend/         # React frontend
│   ├── src/
│   │   ├── components/
│   │   └── App.js
│   └── package.json
├── requirements.txt  # Python dependencies
├── Dockerfile       # Docker configuration
└── docker-compose.yml
```

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- [Stability AI](https://stability.ai/) for Stable Diffusion XL
- [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) for upscaling
- [Hugging Face](https://huggingface.co/) for model hosting
- [FastAPI](https://fastapi.tiangolo.com/) for the backend framework
- [React](https://reactjs.org/) for the frontend framework
