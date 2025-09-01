import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { Upload, Download, Zap, Image as ImageIcon } from 'lucide-react';

const Upscaler = () => {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [upscaledImage, setUpscaledImage] = useState(null);
  const [isUpscaling, setIsUpscaling] = useState(false);
  const [scale, setScale] = useState(4);
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedImage({
          file: file,
          preview: reader.result
        });
        setUpscaledImage(null);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    multiple: false
  });

  const upscaleImage = async () => {
    if (!uploadedImage) {
      setError('Please upload an image first');
      return;
    }

    setIsUpscaling(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', uploadedImage.file);
      formData.append('scale', scale);

      const response = await axios.post('/upscale', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setUpscaledImage(response.data);
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to upscale image');
    } finally {
      setIsUpscaling(false);
    }
  };

  const downloadImage = () => {
    if (!upscaledImage) return;
    
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${upscaledImage.image}`;
    link.download = `upscaled_${Date.now()}.png`;
    link.click();
  };

  const clearImages = () => {
    setUploadedImage(null);
    setUpscaledImage(null);
    setError('');
  };

  return (
    <div className="space-y-8">
      {/* Upload Area */}
      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Upload Image</h2>
        
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-primary-500 bg-primary-500/10'
              : 'border-dark-600 hover:border-dark-500'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="mx-auto mb-4 text-dark-400" size={48} />
          {isDragActive ? (
            <p className="text-primary-500">Drop the image here...</p>
          ) : (
            <div>
              <p className="text-white mb-2">Drag & drop an image here, or click to select</p>
              <p className="text-dark-400 text-sm">Supports JPEG, PNG, WebP</p>
            </div>
          )}
        </div>

        {uploadedImage && (
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <ImageIcon className="text-green-500" size={20} />
              <span className="text-white">{uploadedImage.file.name}</span>
              <span className="text-dark-400 text-sm">
                ({Math.round(uploadedImage.file.size / 1024)} KB)
              </span>
            </div>
            <button
              onClick={clearImages}
              className="text-red-400 hover:text-red-300 transition-colors"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Upscaling Controls */}
      {uploadedImage && (
        <div className="bg-dark-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Upscaling Options</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Scale Factor
              </label>
              <select
                value={scale}
                onChange={(e) => setScale(parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value={2}>2x</option>
                <option value={3}>3x</option>
                <option value={4}>4x</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={upscaleImage}
                disabled={isUpscaling}
                className="w-full px-6 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-dark-600 disabled:cursor-not-allowed text-white font-medium rounded-md transition-colors flex items-center justify-center space-x-2"
              >
                {isUpscaling ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Upscaling<span className="loading-dots"></span></span>
                  </>
                ) : (
                  <>
                    <Zap size={20} />
                    <span>Upscale Image</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-900/20 border border-red-500 rounded-md text-red-400">
              {error}
            </div>
          )}
        </div>
      )}

      {/* Image Comparison */}
      {(uploadedImage || upscaledImage) && (
        <div className="bg-dark-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Results</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Original Image */}
            <div>
              <h3 className="text-lg font-medium text-white mb-3">Original</h3>
              <div className="relative">
                <img
                  src={uploadedImage?.preview}
                  alt="Original"
                  className="w-full rounded-lg shadow-lg"
                />
                {uploadedImage && (
                  <div className="absolute top-2 left-2 bg-dark-900/80 text-white px-2 py-1 rounded text-sm">
                    {uploadedImage.file.name}
                  </div>
                )}
              </div>
            </div>

            {/* Upscaled Image */}
            <div>
              <h3 className="text-lg font-medium text-white mb-3">
                Upscaled {scale}x
              </h3>
              {upscaledImage ? (
                <div className="relative">
                  <img
                    src={`data:image/png;base64,${upscaledImage.image}`}
                    alt="Upscaled"
                    className="w-full rounded-lg shadow-lg"
                  />
                  <div className="absolute top-2 left-2 bg-dark-900/80 text-white px-2 py-1 rounded text-sm">
                    {upscaledImage.upscaled_size[0]} × {upscaledImage.upscaled_size[1]}
                  </div>
                  
                  <div className="mt-3 flex justify-between items-center">
                    <div className="text-sm text-dark-400">
                      <p>Original: {upscaledImage.original_size[0]} × {upscaledImage.original_size[1]}</p>
                      <p>Upscaled: {upscaledImage.upscaled_size[0]} × {upscaledImage.upscaled_size[1]}</p>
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
                    <Zap size={48} className="mx-auto mb-4" />
                    <p>No upscaled image yet</p>
                    <p className="text-sm">Click "Upscale Image" to process</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Upscaler;
