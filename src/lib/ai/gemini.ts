import { GoogleGenAI } from "@google/genai";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export interface StoryInput {
  children: Array<{
    name: string;
    age: number;
    personality: string[];
    role: string;
  }>;
  template: string;
  answers: Record<string, string>;
}

export interface GeneratedStory {
  title: string;
  pages: Array<{
    pageNumber: number;
    text: string;
    sceneDescription: string;
    hasVideo: boolean;
    videoDescription?: string;
  }>;
}

export async function generateStoryText(input: StoryInput): Promise<GeneratedStory> {
  const childDescriptions = input.children
    .map(
      (c) =>
        `- ${c.name} (age ${c.age}, ${c.role}): ${c.personality.join(", ")}`
    )
    .join("\n");

  const answersText = Object.entries(input.answers)
    .map(([q, a]) => `Q: ${q}\nA: ${a}`)
    .join("\n\n");

  const prompt = `You are a children's book author creating a personalized storybook.
Create a heartwarming, age-appropriate story based on the following information.

CHILDREN FEATURED:
${childDescriptions}

STORY TEMPLATE: ${input.template}

PARENT'S ANSWERS ABOUT THEIR YEAR:
${answersText}

Create a story with exactly 12 pages. For each page, provide:
1. The story text (2-4 sentences, suitable for reading aloud to children ages 4-8)
2. A detailed scene description for illustration (describe the visual scene including the child's appearance, setting, lighting, mood, and any other characters/objects)
3. Whether this page should have an animated video scene (mark 4 key moments as having video)
4. If hasVideo is true, provide a video motion description (what movement/action happens in the scene)

The story should:
- Feature the child/children as the hero(es)
- Reference real memories and adventures from the parent's answers
- Be warm, encouraging, and celebrate the child's year
- End on a hopeful note about the year ahead

IMPORTANT: For scene descriptions, always describe the child by name and include specific visual details so they can be consistently illustrated. The illustration style should be warm, whimsical children's book illustration with soft colors.

Respond in valid JSON format:
{
  "title": "Story Title",
  "pages": [
    {
      "pageNumber": 1,
      "text": "Story text for page 1...",
      "sceneDescription": "Detailed visual description for illustration...",
      "hasVideo": true/false,
      "videoDescription": "Motion description if hasVideo is true..."
    }
  ]
}`;

  const response = await genAI.models.generateContent({
    model: "gemini-2.5-pro-preview-06-05",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  const text = response.text || "";

  // Parse the JSON response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse story JSON from response");
  }

  const story: GeneratedStory = JSON.parse(jsonMatch[0]);
  return story;
}

export async function refineSceneDescription(
  sceneDescription: string,
  childName: string,
  childAge: number
): Promise<string> {
  const prompt = `Enhance this scene description for a children's book illustration.
Make it more specific and detailed while maintaining the same scene concept.

Original: ${sceneDescription}

Child's name: ${childName}
Child's age: ${childAge}

The enhanced description should:
- Be specific about the child's appearance and expression
- Include lighting and mood details
- Specify the art style as "warm, whimsical children's book illustration, soft watercolor-like colors"
- Be suitable for AI image generation

Respond with only the enhanced scene description, no other text.`;

  const response = await genAI.models.generateContent({
    model: "gemini-2.5-flash-preview-05-20",
    contents: prompt,
  });

  return response.text || sceneDescription;
}
