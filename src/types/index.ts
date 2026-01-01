export interface Child {
  id: string;
  userId: string;
  name: string;
  age: number;
  personality: string[];
  createdAt: Date;
  referencePhotos?: ReferencePhoto[];
}

export interface ReferencePhoto {
  id: string;
  childId: string;
  fileName: string;
  filePath: string;
  fileUrl: string;
  isPrimary: boolean;
  uploadedAt: Date;
}

export interface StoryBook {
  id: string;
  userId: string;
  title: string | null;
  status: "draft" | "generating" | "completed" | "failed";
  template: string;
  questionnaireAnswers: Record<string, string> | null;
  generatedStory: GeneratedStory | null;
  createdAt: Date;
  completedAt: Date | null;
  children?: StoryChild[];
  pages?: Page[];
}

export interface StoryChild {
  id: string;
  storyId: string;
  childId: string;
  role: string;
  child?: Child;
}

export interface Page {
  id: string;
  storyId: string;
  pageNumber: number;
  textContent: string | null;
  illustrationPrompt: string | null;
  illustrationUrl: string | null;
  videoPrompt: string | null;
  videoUrl: string | null;
  hasVideo: boolean;
  createdAt: Date;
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

export interface GenerationJob {
  id: string;
  storyId: string;
  pageId: string | null;
  jobType: "story_text" | "illustration" | "video";
  status: "pending" | "processing" | "completed" | "failed";
  errorMessage: string | null;
  startedAt: Date | null;
  completedAt: Date | null;
}

export interface QuestionnaireAnswers {
  biggestAdventure: string;
  proudestMoment: string;
  favoriteFriend: string;
  funniestMemory: string;
  dreamForNextYear: string;
}

export const QUESTIONNAIRE_QUESTIONS = [
  {
    id: "biggestAdventure",
    question: "What was their biggest adventure this year?",
    placeholder: "We went camping and saw a bear!",
  },
  {
    id: "proudestMoment",
    question: "What moment were they most proud of?",
    placeholder: "Learning to ride a bike without training wheels",
  },
  {
    id: "favoriteFriend",
    question: "Who is their favorite friend or companion?",
    placeholder: "Their dog Max, they're inseparable",
  },
  {
    id: "funniestMemory",
    question: "What's the funniest thing that happened?",
    placeholder: "When dad fell in the lake trying to catch a fish",
  },
  {
    id: "dreamForNextYear",
    question: "What are they dreaming about for next year?",
    placeholder: "They want to visit the ocean and see dolphins",
  },
];

export const STORY_TEMPLATES = [
  {
    id: "year_of_adventures",
    name: "A Year of Adventures",
    description:
      "Celebrate all the amazing moments from the past year in one magical story.",
  },
];

export const PERSONALITY_TRAITS = [
  "adventurous",
  "creative",
  "curious",
  "kind",
  "funny",
  "brave",
  "gentle",
  "energetic",
  "thoughtful",
  "imaginative",
  "caring",
  "playful",
  "determined",
  "loving",
  "smart",
];
