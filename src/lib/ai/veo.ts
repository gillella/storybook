import { GoogleGenAI } from "@google/genai";
import * as fs from "fs";
import * as path from "path";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export interface VideoGenerationOptions {
  prompt: string;
  imageFilePath?: string; // First frame image
  durationSeconds?: 4 | 6 | 8;
  aspectRatio?: "16:9" | "9:16";
  resolution?: "720p" | "1080p";
  outputPath: string;
}

export async function generateVideo(
  options: VideoGenerationOptions
): Promise<string> {
  const {
    prompt,
    imageFilePath,
    durationSeconds = 6,
    aspectRatio = "16:9",
    resolution = "1080p",
    outputPath,
  } = options;

  // Build generation config
  const generateVideoConfig: Record<string, unknown> = {
    aspectRatio,
    durationSeconds: String(durationSeconds),
    resolution,
  };

  // If we have a starting image, include it
  let image: { imageBytes: string; mimeType: string } | undefined;
  if (imageFilePath && fs.existsSync(imageFilePath)) {
    const imageData = fs.readFileSync(imageFilePath);
    const ext = path.extname(imageFilePath).toLowerCase();
    const mimeType =
      ext === ".png"
        ? "image/png"
        : ext === ".webp"
        ? "image/webp"
        : "image/jpeg";

    image = {
      imageBytes: imageData.toString("base64"),
      mimeType,
    };
  }

  // Generate video using Veo
  const operation = await genAI.models.generateVideos({
    model: "veo-3.0-generate-preview",
    prompt: `${prompt}

Style: Warm, magical children's storybook animation. Soft, gentle movements. The scene should feel dreamlike and whimsical.`,
    image,
    config: generateVideoConfig,
  });

  // Poll for completion
  let result = operation;
  while (!result.done) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    result = await genAI.operations.getVideosOperation({
      operation: result,
    });
  }

  // Extract and save the video
  if (result.response?.generatedVideos?.[0]?.video?.uri) {
    const videoUri = result.response.generatedVideos[0].video.uri;

    // Download the video
    const videoResponse = await fetch(videoUri);
    if (!videoResponse.ok) {
      throw new Error(`Failed to download video: ${videoResponse.statusText}`);
    }

    const videoBuffer = Buffer.from(await videoResponse.arrayBuffer());

    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, videoBuffer);
    return outputPath;
  }

  throw new Error("No video generated in response");
}

export async function generateSceneVideo(
  sceneDescription: string,
  videoMotionDescription: string,
  illustrationPath: string,
  pageNumber: number,
  storyId: string
): Promise<string> {
  const prompt = `${sceneDescription}

Motion: ${videoMotionDescription}

This is an animated scene from a children's storybook. The animation should be gentle and magical, with soft movements that bring the illustration to life.`;

  const outputPath = path.join(
    process.cwd(),
    "uploads",
    "generated",
    storyId,
    `video-page-${pageNumber}.mp4`
  );

  return generateVideo({
    prompt,
    imageFilePath: illustrationPath,
    durationSeconds: 6,
    aspectRatio: "16:9",
    resolution: "1080p",
    outputPath,
  });
}
