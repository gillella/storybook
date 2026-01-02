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

export interface QuestionnaireQuestion {
  id: string;
  question: string;
  placeholder: string;
}

export interface StoryTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  questions: QuestionnaireQuestion[];
}

// Default questions for "A Year of Adventures"
export const QUESTIONNAIRE_QUESTIONS: QuestionnaireQuestion[] = [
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

export const STORY_TEMPLATES: StoryTemplate[] = [
  {
    id: "year_of_adventures",
    name: "A Year of Adventures",
    description:
      "Celebrate all the amazing moments from the past year in one magical story.",
    icon: "calendar",
    questions: QUESTIONNAIRE_QUESTIONS,
  },
  {
    id: "birthday_hero",
    name: "Birthday Hero",
    description:
      "A magical birthday adventure where your child becomes the hero of their special day.",
    icon: "cake",
    questions: [
      {
        id: "birthdayAge",
        question: "How old are they turning?",
        placeholder: "7 years old",
      },
      {
        id: "birthdayWish",
        question: "What's their biggest birthday wish?",
        placeholder: "A puppy, or a trip to Disneyland",
      },
      {
        id: "favoriteGift",
        question: "What kind of gifts do they love most?",
        placeholder: "Art supplies, LEGO sets, books about dinosaurs",
      },
      {
        id: "birthdayTradition",
        question: "Do you have any special birthday traditions?",
        placeholder: "Pancakes for breakfast, birthday crowns, treasure hunts",
      },
      {
        id: "partyTheme",
        question: "What theme or activity would make their birthday perfect?",
        placeholder: "Superhero party, princess tea party, space adventure",
      },
    ],
  },
  {
    id: "superhero_adventure",
    name: "Superhero Adventure",
    description:
      "Transform your child into a superhero who saves the day with their unique powers.",
    icon: "zap",
    questions: [
      {
        id: "superPower",
        question: "If they had a superpower, what would it be?",
        placeholder: "Flying, super strength, talking to animals",
      },
      {
        id: "heroName",
        question: "What would their superhero name be?",
        placeholder: "Captain Brave, The Lightning Kid, Super Star",
      },
      {
        id: "helpWho",
        question: "Who would they want to help or protect?",
        placeholder: "Their little sister, animals, their neighborhood",
      },
      {
        id: "braveMoment",
        question: "Tell us about a time they were really brave",
        placeholder: "Standing up for a friend, trying something scary",
      },
      {
        id: "villainChallenge",
        question: "What kind of challenge should the story villain create?",
        placeholder: "Stealing all the toys, making everyone forget how to laugh",
      },
    ],
  },
  {
    id: "magical_journey",
    name: "Magical Journey",
    description:
      "A fantastical adventure through enchanted lands with wizards, fairies, and magical creatures.",
    icon: "sparkles",
    questions: [
      {
        id: "magicalCreature",
        question: "What magical creature would they want as a friend?",
        placeholder: "A dragon, a unicorn, a talking owl",
      },
      {
        id: "magicalPower",
        question: "What magical ability would they have?",
        placeholder: "Making things grow, granting wishes, changing weather",
      },
      {
        id: "enchantedPlace",
        question: "What kind of magical place would they love to visit?",
        placeholder: "A candy kingdom, a cloud castle, an underwater palace",
      },
      {
        id: "questItem",
        question: "What special item would they search for on their quest?",
        placeholder: "A magical gem, a golden key, an ancient spell book",
      },
      {
        id: "magicalLesson",
        question: "What important lesson are they learning right now?",
        placeholder: "Being patient, sharing with others, believing in yourself",
      },
    ],
  },
  {
    id: "ocean_explorer",
    name: "Ocean Explorer",
    description:
      "Dive into an underwater adventure discovering sea creatures and hidden treasures.",
    icon: "waves",
    questions: [
      {
        id: "favoriteSeaCreature",
        question: "What's their favorite sea creature?",
        placeholder: "Dolphins, sea turtles, octopus, whales",
      },
      {
        id: "underwaterDiscovery",
        question: "What would they love to discover underwater?",
        placeholder: "A sunken pirate ship, a mermaid city, a giant pearl",
      },
      {
        id: "oceanFear",
        question: "Is there anything about the ocean that excites or scares them?",
        placeholder: "The deep dark water, sharks, how big whales are",
      },
      {
        id: "beachMemory",
        question: "Do they have a favorite beach or water memory?",
        placeholder: "Building sandcastles, swimming with fish, collecting shells",
      },
      {
        id: "submarineCrew",
        question: "Who would they want on their submarine crew?",
        placeholder: "Their best friend, their pet, their grandparents",
      },
    ],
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
