import React, { useState } from 'react';
import TextToImage from './components/TextToImage';
import Upscaler from './components/Upscaler';
import Header from './components/Header';
import { Image, Zap } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('text2img');

  return (
    <div className="min-h-screen bg-dark-900">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-dark-800 rounded-lg p-1 mb-8 max-w-md mx-auto">
          <button
            onClick={() => setActiveTab('text2img')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200 ${
              activeTab === 'text2img'
                ? 'bg-primary-600 text-white shadow-lg'
                : 'text-dark-300 hover:text-white hover:bg-dark-700'
            }`}
          >
            <Image size={20} />
            <span>Text to Image</span>
          </button>
          <button
            onClick={() => setActiveTab('upscaler')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200 ${
              activeTab === 'upscaler'
                ? 'bg-primary-600 text-white shadow-lg'
                : 'text-dark-300 hover:text-white hover:bg-dark-700'
            }`}
          >
            <Zap size={20} />
            <span>Upscaler</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="max-w-6xl mx-auto">
          {activeTab === 'text2img' && <TextToImage />}
          {activeTab === 'upscaler' && <Upscaler />}
        </div>
      </main>
    </div>
  );
}

export default App;
