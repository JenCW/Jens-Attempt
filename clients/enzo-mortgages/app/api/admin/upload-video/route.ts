import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir, readFile } from "fs/promises";
import path from "path";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const videoFile = formData.get("video") as File;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const category = formData.get("category") as string;
    const date = formData.get("date") as string;

    if (!videoFile || !title || !description) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Create a safe filename from the title
    const timestamp = Date.now();
    const safeFilename = `${timestamp}-${videoFile.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;

    // Save video file to public/videos/clientvids/
    const videoDir = path.join(process.cwd(), "public", "videos", "clientvids");
    await mkdir(videoDir, { recursive: true });

    const bytes = await videoFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const videoPath = path.join(videoDir, safeFilename);
    await writeFile(videoPath, buffer);

    // Read existing videos.json
    const jsonPath = path.join(process.cwd(), "public", "data", "videos.json");
    let videos = [];

    try {
      const jsonContent = await readFile(jsonPath, "utf8");
      videos = JSON.parse(jsonContent);
    } catch (error) {
      // File doesn't exist or is invalid, start with empty array
      videos = [];
    }

    // Generate new video ID
    const maxId = videos.reduce((max: number, v: any) => {
      const idNum = parseInt(v.id.replace("video-", ""));
      return idNum > max ? idNum : max;
    }, 0);
    const newId = `video-${String(maxId + 1).padStart(3, "0")}`;

    // Add new video to the beginning of the array
    const newVideo = {
      id: newId,
      title,
      description,
      filename: safeFilename,
      date,
      category,
    };

    videos.unshift(newVideo);

    // Write back to videos.json
    await writeFile(jsonPath, JSON.stringify(videos, null, 2));

    return NextResponse.json({
      success: true,
      video: newVideo
    });

  } catch (error) {
    console.error("Video upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload video" },
      { status: 500 }
    );
  }
}
