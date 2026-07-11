import React from 'react';
import { Download, Video, Music } from 'lucide-react';
import type { VideoFormat } from '../types';

interface DownloadOptionsProps {
  formats: VideoFormat[];
  videoUrl: string;
}

export function DownloadOptions({ formats, videoUrl }: DownloadOptionsProps) {
  // Group and sort formats
  const videoFormats = formats
    .filter(f => f.hasVideo)
    .sort((a, b) => {
      // Sort by resolution (extracting number from qualityLabel if possible)
      const resA = parseInt(a.qualityLabel) || 0;
      const resB = parseInt(b.qualityLabel) || 0;
      return resB - resA;
    });

  const audioFormats = formats
    .filter(f => !f.hasVideo && f.hasAudio)
    .sort((a, b) => b.audioBitrate - a.audioBitrate);

  // Filter out duplicates (keep highest quality of each resolution)
  const uniqueVideoFormats = Array.from(new Map(videoFormats.map(f => [f.qualityLabel, f])).values());
  const bestAudioFormat = audioFormats[0];

  const handleDownload = (itag: string) => {
    window.location.href = `/api/download?url=${encodeURIComponent(videoUrl)}&itag=${itag}`;
  };

  return (
    <div className="w-full mt-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 px-1">Available Downloads</h3>
      
      <div className="grid gap-3">
        {uniqueVideoFormats.map((format) => (
          <div key={format.itag} className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-100 hover:border-blue-100 hover:shadow-sm transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-100 transition-colors">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{format.qualityLabel}</p>
                <p className="text-xs text-gray-500 uppercase">{format.container}</p>
              </div>
            </div>
            <button
              onClick={() => handleDownload(format.itag)}
              className="px-5 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
        ))}

        {bestAudioFormat && (
          <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-100 hover:border-purple-100 hover:shadow-sm transition-all group mt-2">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 group-hover:bg-purple-100 transition-colors">
                <Music className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Audio Only</p>
                <p className="text-xs text-gray-500 uppercase">{bestAudioFormat.audioBitrate}kbps {bestAudioFormat.container}</p>
              </div>
            </div>
            <button
              onClick={() => handleDownload(bestAudioFormat.itag)}
              className="px-5 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
