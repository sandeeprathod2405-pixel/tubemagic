import express from "express";
import path from "path";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import { Innertube, UniversalCache, Platform } from "youtubei.js";
import vm from "vm";
import https from "https";

// Set up the Platform eval shim using vm for URL deciphering
Platform.shim.eval = (code: any, env: any) => {
  const context = vm.createContext(env);
  const result = vm.runInContext('(() => {' + code.output + '})()', context);
  if (code.exported) {
    for (const ext of code.exported) {
      env[ext] = context[ext];
    }
  }
  return result;
};

// Global yt instance
let ytClient: Innertube | null = null;

async function getYt() {
  if (!ytClient) {
    ytClient = await Innertube.create({
      cache: new UniversalCache(false),
      generate_session_po_token: true
    });
  }
  return ytClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get("/api/info", async (req, res) => {
    try {
      const url = req.query.url as string;
      if (!url) {
        return res.status(400).json({ error: "Missing YouTube URL" });
      }

      const yt = await getYt();
      
      let videoId = url;
      // Extract video ID from common URL formats
      if (url.includes('youtube.com/') || url.includes('youtu.be/')) {
        const match = url.match(/[?&]v=([^&]+)/) || url.match(/youtu\.be\/([^?]+)/);
        if (match && match[1]) {
          videoId = match[1];
        }
      }

      if (!videoId) {
        return res.status(400).json({ error: "Invalid YouTube URL" });
      }

      const info = await yt.getInfo(videoId);
      
      if (info.playability_status?.status && info.playability_status.status !== 'OK') {
        throw new Error(info.playability_status.reason || "Video is unavailable or requires sign-in");
      }
      
      const formats = info.streaming_data?.formats.concat(info.streaming_data.adaptive_formats) || [];
      
      const parsedFormats = formats.map((format: any) => {
        return {
          itag: format.itag?.toString(),
          qualityLabel: format.quality_label || (format.has_audio && !format.has_video ? 'Audio' : 'Unknown'),
          hasVideo: format.has_video,
          hasAudio: format.has_audio,
          container: format.mime_type?.split(';')[0]?.split('/')[1] || 'mp4',
          contentLength: format.content_length?.toString() || '0',
          bitrate: format.bitrate || 0,
          audioBitrate: format.average_bitrate || 0,
        };
      });

      res.json({
        title: info.basic_info.title,
        channel: info.basic_info.author,
        duration: info.basic_info.duration?.toString() || "0",
        uploadDate: info.primary_info?.published?.text || "Unknown",
        views: info.basic_info.view_count?.toString() || "0",
        thumbnails: info.basic_info.thumbnail?.map((t: any) => ({
          url: t.url, width: t.width, height: t.height
        })) || [],
        formats: parsedFormats,
      });
    } catch (error: any) {
      console.error("Error fetching info:", error);
      res.status(500).json({ error: error.message || "Failed to fetch video information" });
    }
  });

  app.get("/api/download", async (req, res) => {
    try {
      const url = req.query.url as string;
      const itag = req.query.itag as string;

      if (!url) {
        return res.status(400).json({ error: "Missing YouTube URL" });
      }

      const yt = await getYt();
      
      let videoId = url;
      if (url.includes('youtube.com/') || url.includes('youtu.be/')) {
        const match = url.match(/[?&]v=([^&]+)/) || url.match(/youtu\.be\/([^?]+)/);
        if (match && match[1]) {
          videoId = match[1];
        }
      }

      const info = await yt.getInfo(videoId);
      
      if (info.playability_status?.status && info.playability_status.status !== 'OK') {
        throw new Error(info.playability_status.reason || "Video is unavailable or requires sign-in");
      }
      
      const formats = info.streaming_data?.formats.concat(info.streaming_data.adaptive_formats) || [];
      const format = formats.find((f: any) => f.itag?.toString() === itag);
      
      if (!format) {
        return res.status(400).json({ error: "Could not find requested format" });
      }

      const title = info.basic_info.title?.replace(/[^\w\s-]/gi, "") || "video";
      const container = format.mime_type?.split(';')[0]?.split('/')[1] || 'mp4';
      const filename = `${title}.${container}`;

      res.header("Content-Disposition", `attachment; filename="${filename}"`);
      if (format.mime_type) {
        res.header("Content-Type", format.mime_type.split(';')[0]);
      }

      const stream = await yt.download(videoId, {
        itag: parseInt(itag, 10)
      });

      // Stream is a Web ReadableStream
      for await (const chunk of stream) {
        res.write(chunk);
      }
      res.end();

    } catch (error: any) {
      console.error("Error downloading:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: error.message || "Failed to start download" });
      }
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
