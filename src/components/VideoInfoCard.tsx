import React from 'react';
import { Clock, Eye, Calendar, User } from 'lucide-react';
import type { VideoInfo } from '../types';

interface VideoInfoCardProps {
  info: VideoInfo;
}

export function VideoInfoCard({ info }: VideoInfoCardProps) {
  const thumbnail = info.thumbnails[info.thumbnails.length - 1]?.url;

  const formatDuration = (seconds: string) => {
    const sec = parseInt(seconds, 10) || 0;
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const formatViews = (views: string) => {
    return new Intl.NumberFormat('en-US', { notation: 'compact' }).format(parseInt(views, 10));
  };

  return (
    <div className="w-full bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row gap-6">
      <div className="w-full md:w-1/3 aspect-video bg-gray-100 rounded-xl overflow-hidden shrink-0">
        {thumbnail && (
          <img src={thumbnail} alt={info.title} className="w-full h-full object-cover" />
        )}
      </div>
      
      <div className="flex flex-col justify-center flex-1">
        <h2 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">{info.title}</h2>
        
        <div className="flex items-center text-gray-600 mb-4">
          <User className="w-4 h-4 mr-2" />
          <span className="font-medium">{info.channel}</span>
        </div>
        
        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
          <div className="flex items-center bg-gray-50 px-3 py-1.5 rounded-lg">
            <Clock className="w-4 h-4 mr-2" />
            {formatDuration(info.duration)}
          </div>
          <div className="flex items-center bg-gray-50 px-3 py-1.5 rounded-lg">
            <Eye className="w-4 h-4 mr-2" />
            {formatViews(info.views)} views
          </div>
          <div className="flex items-center bg-gray-50 px-3 py-1.5 rounded-lg">
            <Calendar className="w-4 h-4 mr-2" />
            {info.uploadDate !== 'Unknown' 
              ? (isNaN(new Date(info.uploadDate).getTime()) ? info.uploadDate : new Date(info.uploadDate).toLocaleDateString()) 
              : 'Unknown Date'}
          </div>
        </div>
      </div>
    </div>
  );
}
