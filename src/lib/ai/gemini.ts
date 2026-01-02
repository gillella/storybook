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

// Template-specific story guidelines
const TEMPLATE_GUIDELINES: Record<string, string> = {
  year_of_adventures: `
STORY THEME: A Year of Adventures
Create a heartwarming story that celebrates all the amazing moments from the past year.

The story should:
- Feature the child/children as the hero(es) of their own year
- Reference real memories and adventures from the parent's answers
- Be warm, encouraging, and celebrate the child's growth and achievements
- End on a hopeful note about the year ahead
- Include seasonal elements (spring, summer, fall, winter adventures)
`,

  birthday_hero: `
STORY THEME: Birthday Hero
Create a magical birthday adventure story where the child becomes the hero of their special day.

The story should:
- Center around a magical birthday adventure
- Incorporate the child's birthday wishes and favorite things
- Include party elements and birthday traditions mentioned
- Feature the child discovering they have special powers or abilities on their birthday
- Build to a climax where they use their birthday magic to help others or achieve something wonderful
- End with a celebration and looking forward to the adventures of being a year older
`,

  superhero_adventure: `
STORY THEME: Superhero Adventure
Create an action-packed superhero story where the child transforms into a hero with amazing powers.

The story should:
- Show the child discovering or using their special superpower
- Include their chosen superhero name and identity
- Feature a fun, age-appropriate challenge or villain to overcome
- Highlight moments where the child's bravery and kindness save the day
- Show them helping and protecting the people/things they care about
- End with the child being celebrated as a true hero
- Include exciting action scenes but keep them gentle and age-appropriate
`,

  magical_journey: `
STORY THEME: Magical Journey
Create a fantastical adventure through enchanted lands with magical creatures and wonders.

The story should:
- Transport the child to a magical realm full of wonder
- Feature their chosen magical creature as a companion/friend
- Give the child magical abilities they use throughout the journey
- Include beautiful, enchanted locations (castles, forests, floating islands, etc.)
- Center around a quest for something important
- Weave in the lesson they're learning in a natural, story-driven way
- End with the child returning home, changed and wiser from their adventure
`,

  ocean_explorer: `
STORY THEME: Ocean Explorer
Create an underwater adventure discovering sea creatures, hidden treasures, and ocean wonders.

The story should:
- Take the child on a submarine or magical underwater journey
- Feature their favorite sea creatures as friends and guides
- Include discovering amazing underwater locations (coral reefs, sunken ships, underwater cities)
- Build toward finding something wonderful beneath the waves
- Include their submarine crew/companions in the adventure
- Address any ocean fears in a reassuring, empowering way
- End with the child surfacing with new treasures (physical or emotional) and ocean friends
`,
};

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

  const templateGuidelines = TEMPLATE_GUIDELINES[input.template] || TEMPLATE_GUIDELINES.year_of_adventures;

  const prompt = `You are a children's book author creating a personalized storybook.
Create a heartwarming, age-appropriate story based on the following information.

CHILDREN FEATURED:
${childDescriptions}

${templateGuidelines}

PARENT'S INPUT:
${answersText}

Create a story with exactly 12 pages. For each page, provide:
1. The story text (2-4 sentences, suitable for reading aloud to children ages 4-8)
2. A detailed scene description for illustration (describe the visual scene including the child's appearance, setting, lighting, mood, and any other characters/objects)
3. Whether this page should have an animated video scene (mark 4 key moments as having video)
4. If hasVideo is true, provide a video motion description (what movement/action happens in the scene)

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
