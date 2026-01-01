import { GoogleGenAI } from "@google/genai";
import * as fs from "fs";
import * as path from "path";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export interface ReferenceImage {
  filePath: string;
  mimeType: string;
}

export interface ImageGenerationOptions {
  prompt: string;
  referenceImages?: ReferenceImage[];
  aspectRatio?: "1:1" | "3:4" | "4:3" | "16:9" | "9:16";
  outputPath: string;
}

export async function generateIllustration(
  options: ImageGenerationOptions
): Promise<string> {
  const { prompt, referenceImages = [], aspectRatio = "4:3", outputPath } = options;

  // Build the content parts array
  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

  // Add reference images if provided (for character consistency)
  if (referenceImages.length > 0) {
    parts.push({
      text: `I'm providing ${referenceImages.length} reference photo(s) of the child.
Please maintain exact facial features, hair color, and proportions from these references in the generated illustration.
Use the reference images to ensure character consistency.`,
    });

    for (const ref of referenceImages) {
      const imageData = fs.readFileSync(ref.filePath);
      const base64Data = imageData.toString("base64");
      parts.push({
        inlineData: {
          mimeType: ref.mimeType,
          data: base64Data,
        },
      });
    }
  }

  // Add the main prompt with style guidance
  const enhancedPrompt = `${prompt}

Style: Warm, whimsical children's book illustration with soft watercolor-like colors, gentle lighting, suitable for ages 4-10. The image should feel magical and heartwarming.

IMPORTANT: If reference photos were provided, maintain the exact facial features, hair color, skin tone, and proportions of the child shown in those photos. The child in the illustration must be recognizable as the same person from the reference photos.`;

  parts.push({ text: enhancedPrompt });

  // Generate the image
  const response = await genAI.models.generateContent({
    model: "gemini-2.0-flash-exp-image-generation",
    contents: { parts },
    config: {
      responseModalities: ["image", "text"],
      // @ts-expect-error - imageGenerationConfig not in types yet
      imageGenerationConfig: {
        aspectRatio,
      },
    },
  });

  // Extract and save the generated image
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      const partData = part as { inlineData?: { data?: string } };
      if (partData.inlineData?.data) {
        const imageData = Buffer.from(partData.inlineData.data, "base64");

        // Ensure output directory exists
        const outputDir = path.dirname(outputPath);
        if (!fs.existsSync(outputDir)) {
          fs.mkdirSync(outputDir, { recursive: true });
        }

        fs.writeFileSync(outputPath, imageData);
        return outputPath;
      }
    }
  }

  throw new Error("No image generated in response");
}

export async function generateIllustrationWithConsistency(
  sceneDescription: string,
  childName: string,
  referencePhotoPaths: string[],
  pageNumber: number,
  storyId: string
): Promise<string> {
  // Prepare reference images
  const referenceImages: ReferenceImage[] = referencePhotoPaths
    .slice(0, 5) // Nano Banana supports up to 5 face references
    .map((filePath) => {
      const ext = path.extname(filePath).toLowerCase();
      const mimeType =
        ext === ".png"
          ? "image/png"
          : ext === ".webp"
          ? "image/webp"
          : "image/jpeg";
      return { filePath, mimeType };
    });

  // Build prompt with character anchoring
  const prompt = `Create an illustration for a children's storybook.

Scene: ${sceneDescription}

The main character is ${childName}. This is the same ${childName} shown in the reference photos.
Maintain exact facial features, hair, and proportions. The character should be instantly recognizable as the same person.`;

  const outputPath = path.join(
    process.cwd(),
    "uploads",
    "generated",
    storyId,
    `page-${pageNumber}.png`
  );

  return generateIllustration({
    prompt,
    referenceImages,
    aspectRatio: "4:3",
    outputPath,
  });
}
