import React, { useState, useEffect } from 'react';
import { Sparkles, Wifi, WifiOff } from 'lucide-react';
import axios from 'axios';

const Header = () => {
  const [isOnline, setIsOnline] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState({ sdxl: false, upscaler: false });

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await axios.get('/health');
        setIsOnline(true);
        setModelsLoaded(response.data.models_loaded);
      } catch (error) {
        setIsOnline(false);
        setModelsLoaded({ sdxl: false, upscaler: false });
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-dark-800 border-b border-dark-700">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Sparkles className="text-primary-500" size={32} />
            <div>
              <h1 className="text-2xl font-bold text-white">SDXL Web UI</h1>
              <p className="text-dark-400 text-sm">Stable Diffusion XL with Upscaling</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Model Status */}
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                <div className={`w-2 h-2 rounded-full ${modelsLoaded.sdxl ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm text-dark-300">SDXL</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className={`w-2 h-2 rounded-full ${modelsLoaded.upscaler ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm text-dark-300">Upscaler</span>
              </div>
            </div>
            
            {/* Connection Status */}
            <div className="flex items-center space-x-2">
              {isOnline ? (
                <Wifi className="text-green-500" size={20} />
              ) : (
                <WifiOff className="text-red-500" size={20} />
              )}
              <span className={`text-sm ${isOnline ? 'text-green-500' : 'text-red-500'}`}>
                {isOnline ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
