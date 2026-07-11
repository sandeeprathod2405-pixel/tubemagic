export interface VideoFormat {
  itag: string;
  qualityLabel: string;
  hasVideo: boolean;
  hasAudio: boolean;
  container: string;
  contentLength: string;
  bitrate: number;
  audioBitrate: number;
}

export interface VideoInfo {
  title: string;
  channel: string;
  duration: string;
  uploadDate: string;
  views: string;
  thumbnails: { url: string; width: number; height: number }[];
  formats: VideoFormat[];
}
