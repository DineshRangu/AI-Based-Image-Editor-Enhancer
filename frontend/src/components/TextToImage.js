import React, { useState } from 'react';
import axios from 'axios';
import { Wand2, Download, RefreshCw, Settings } from 'lucide-react';

const TextToImage = () => {
  const [formData, setFormData] = useState({
    prompt: '',
    negative_prompt: '',
    width: 1024,
    height: 1024,
    num_inference_steps: 20,
    guidance_scale: 7.5,
    seed: null
  });
  
  const [generatedImage, setGeneratedImage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'seed' ? (value === '' ? null : parseInt(value)) : 
              ['width', 'height', 'num_inference_steps'].includes(name) ? parseInt(value) :
              ['guidance_scale'].includes(name) ? parseFloat(value) : value
    }));
  };

  const generateRandomSeed = () => {
    const randomSeed = Math.floor(Math.random() * 2147483647);
    setFormData(prev => ({ ...prev, seed: randomSeed }));
  };

  const generateImage = async () => {
    if (!formData.prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const response = await axios.post('/generate', formData);
      setGeneratedImage(response.data);
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to generate image');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${generatedImage.image}`;
    link.download = `sdxl_${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Control Panel */}
      <div className="bg-dark-800 rounded-lg p-6 space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Generate Image</h2>
          
          {/* Prompt Input */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Prompt
              </label>
              <textarea
                name="prompt"
                value={formData.prompt}
                onChange={handleInputChange}
                placeholder="A beautiful landscape with mountains and a lake..."
                className="w-full h-24 px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Negative Prompt
              </label>
              <textarea
                name="negative_prompt"
                value={formData.negative_prompt}
                onChange={handleInputChange}
                placeholder="blurry, low quality, distorted..."
                className="w-full h-20 px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              />
            </div>
          </div>

          {/* Advanced Settings Toggle */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center space-x-2 text-dark-300 hover:text-white transition-colors"
          >
            <Settings size={16} />
            <span>Advanced Settings</span>
          </button>

          {/* Advanced Settings */}
          {showAdvanced && (
            <div className="grid grid-cols-2 gap-4 mt-4 p-4 bg-dark-700 rounded-md">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1">
                  Width
                </label>
                <input
                  type="number"
                  name="width"
                  value={formData.width}
                  onChange={handleInputChange}
                  min="512"
                  max="2048"
                  step="64"
                  className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1">
                  Height
                </label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleInputChange}
                  min="512"
                  max="2048"
                  step="64"
                  className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1">
                  Steps
                </label>
                <input
                  type="number"
                  name="num_inference_steps"
                  value={formData.num_inference_steps}
                  onChange={handleInputChange}
                  min="1"
                  max="100"
                  className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1">
                  Guidance Scale
                </label>
                <input
                  type="number"
                  name="guidance_scale"
                  value={formData.guidance_scale}
                  onChange={handleInputChange}
                  min="1"
                  max="20"
                  step="0.5"
                  className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-dark-300 mb-1">
                  Seed
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    name="seed"
                    value={formData.seed || ''}
                    onChange={handleInputChange}
                    placeholder="Random"
                    className="flex-1 px-3 py-2 bg-dark-600 border border-dark-500 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <button
                    onClick={generateRandomSeed}
                    className="px-3 py-2 bg-dark-600 border border-dark-500 rounded-md text-white hover:bg-dark-500 transition-colors"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={generateImage}
            disabled={isGenerating}
            className="w-full mt-6 px-6 py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-dark-600 disabled:cursor-not-allowed text-white font-medium rounded-md transition-colors flex items-center justify-center space-x-2"
          >
            {isGenerating ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Generating<span className="loading-dots"></span></span>
              </>
            ) : (
              <>
                <Wand2 size={20} />
                <span>Generate Image</span>
              </>
            )}
          </button>

          {error && (
            <div className="mt-4 p-3 bg-red-900/20 border border-red-500 rounded-md text-red-400">
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Image Display */}
      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Generated Image</h2>
        
        {generatedImage ? (
          <div className="space-y-4">
            <div className="relative">
              <img
                src={`data:image/png;base64,${generatedImage.image}`}
                alt="Generated"
                className="w-full rounded-lg shadow-lg"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="text-sm text-dark-400">
                <p>Seed: {generatedImage.seed || 'Random'}</p>
                <p>Prompt: {generatedImage.prompt}</p>
              </div>
              
              <button
                onClick={downloadImage}
                className="px-4 py-2 bg-dark-700 hover:bg-dark-600 text-white rounded-md transition-colors flex items-center space-x-2"
              >
                <Download size={16} />
                <span>Download</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-64 bg-dark-700 rounded-lg border-2 border-dashed border-dark-600">
            <div className="text-center text-dark-400">
              <Wand2 size={48} className="mx-auto mb-4" />
              <p>No image generated yet</p>
              <p className="text-sm">Enter a prompt and click generate</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TextToImage;
