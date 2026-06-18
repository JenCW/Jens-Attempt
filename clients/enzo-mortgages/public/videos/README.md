# Video Management

This folder contains all video files for the Enzo Mortgages website.

## Adding New Videos

1. **Add the video file** to this folder (`/public/videos/`)
   - Supported formats: `.MOV`, `.mov`, `.mp4`, `.webm`
   - Recommended: Use `.mp4` for best browser compatibility

2. **Add video metadata** to `/public/data/videos.json`:
   ```json
   {
     "id": "video-002",
     "title": "Your Video Title",
     "description": "A brief description of the video content",
     "filename": "your-video-file.mp4",
     "date": "2026-01-15",
     "category": "Category Name",
     "featured": false,
     "thumbnail": "/images/videos/your-thumbnail.webp"
   }
   ```

3. **Optional: Add a thumbnail** to `/public/images/videos/`
   - Recommended format: `.webp`
   - If no thumbnail is provided, the component will try to find one automatically
   - Fallback: Uses a default image if thumbnail is missing

## Video Display

Videos are automatically displayed on:
- **Blog Page** (`/blog`) - Shows up to 3 latest videos
- **About Page** (`/about`) - Shows 1 featured video

The `VideoSection` component automatically loads videos from `videos.json` and displays them with:
- Play button overlay
- Category badge
- Title and description
- Publication date
- Click to play in modal

## Video Component Usage

The `VideoSection` component can be used anywhere:

```tsx
import VideoSection from "@/app/components/VideoSection";
import type { Video } from "@/app/data/videos";

// Load videos
const videos = await getVideos(); // or fetch from API

// Display videos
<VideoSection
  videos={videos}
  title="Featured Videos"
  description="Watch our latest content"
  maxVideos={3}
  variant="dark" // or "light"
/>
```

## File Structure

```text
public/
├── videos/
│   ├── IMG_6181.MOV
│   ├── your-video.mp4
│   └── README.md (this file)
├── images/
│   └── videos/
│       ├── IMG_6181.webp (optional thumbnail)
│       └── your-video.webp (optional thumbnail)
└── data/
    └── videos.json (video metadata)
```
