import React, { useState } from 'react';
import { Youtube } from 'lucide-react';
import { SearchForm } from './components/SearchForm';
import { VideoInfoCard } from './components/VideoInfoCard';
import { DownloadOptions } from './components/DownloadOptions';
import type { VideoInfo } from './types';

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [currentUrl, setCurrentUrl] = useState<string | null>(null);

  const handleSearch = async (url: string) => {
    setIsLoading(true);
    setError(null);
    setVideoInfo(null);
    setCurrentUrl(url);

    try {
      const response = await fetch(`/api/info?url=${encodeURIComponent(url)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch video info');
      }

      setVideoInfo(data);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="w-full bg-white border-b border-gray-100 py-6 px-4">
        <div className="max-w-4xl mx-auto flex items-center justify-center gap-3">
          <div className="bg-red-500 p-2 rounded-xl text-white">
            <Youtube className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            YouTube Downloader
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 tracking-tight">
            Download Video & Audio
          </h2>
          <p className="text-gray-500 text-lg">
            Paste a link below to fetch formats and download directly to your device.
          </p>
        </div>

        <SearchForm onSearch={handleSearch} isLoading={isLoading} />

        {error && (
          <div className="mt-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-center text-sm font-medium animate-in fade-in slide-in-from-bottom-2">
            {error}
          </div>
        )}

        {videoInfo && currentUrl && (
          <div className="mt-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <VideoInfoCard info={videoInfo} />
            <DownloadOptions formats={videoInfo.formats} videoUrl={currentUrl} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-sm text-gray-400">
        <p>Built for personal use. Respect copyright laws.</p>
      </footer>
    </div>
  );
}
