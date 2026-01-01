# Our Story Books

Transform your children's photos into personalized AI-generated storybooks where they're the heroes of their own adventure.

## Features

- **Character Consistency**: Upload photos of your children and maintain their exact appearance across all illustrations using Nano Banana Pro's identity anchoring
- **AI Story Generation**: Gemini 2.5 Pro creates personalized narratives based on real memories and adventures
- **Animated Video Scenes**: Key moments come to life with Veo 3.1 video generation, complete with audio
- **Interactive Book Viewer**: Flipbook-style viewer with embedded videos
- **PDF Download**: Export your storybook for printing

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Database**: SQLite with Drizzle ORM
- **AI Services**:
  - Gemini 2.5 Pro - Story text generation
  - Nano Banana Pro (Gemini 3 Pro Image) - Illustrations with character consistency
  - Veo 3.1 - Video scene generation

## Getting Started

### Prerequisites

- Node.js 18+
- Google AI API key with access to:
  - Gemini 2.5 Pro
  - Gemini 3 Pro Image (Nano Banana Pro)
  - Veo 3.1 (requires paid tier)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd storybook

# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Edit .env.local and add your GEMINI_API_KEY

# Initialize the database
npm run db:push

# Start the development server
npm run dev
```

### Environment Variables

```bash
# .env.local

# Google AI API Key (required)
# Get yours at https://aistudio.google.com/
GEMINI_API_KEY=your_api_key_here

# Database (defaults to SQLite)
DATABASE_URL=file:./storybook.db
```

## Project Structure

```
storybook/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (dashboard)/        # Dashboard pages (books, children, create)
│   │   ├── api/                # API routes
│   │   └── page.tsx            # Landing page
│   ├── components/
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── upload/             # Photo upload components
│   │   ├── wizard/             # Story creation wizard
│   │   └── common/             # Shared components
│   ├── lib/
│   │   ├── db/                 # Database schema & queries
│   │   ├── ai/                 # AI service integrations
│   │   └── storage/            # File storage utilities
│   └── types/                  # TypeScript types
├── uploads/                    # User uploaded files (gitignored)
├── drizzle/                    # Database migrations
└── storybook.db               # SQLite database (gitignored)
```

## User Flow

1. **Add Child Profiles**: Create profiles for your children with name, age, and personality traits
2. **Upload Photos**: Add 5-10 reference photos for character consistency
3. **Create Story**: Select children, choose a template, and answer questions about their year
4. **Generate**: AI creates the story, illustrations, and video scenes
5. **View & Download**: Preview the book and download as PDF

## Cost Estimation (Per Book)

| Component | Cost | Notes |
|-----------|------|-------|
| Story text (Gemini 2.5 Pro) | ~$0.05 | ~2K tokens |
| Illustrations (Nano Banana Pro) | ~$2.40 | 12 pages × $0.20/image |
| Video scenes (Veo 3.1) | ~$18.00 | 4 scenes × 6 sec × $0.75/sec |
| **Total** | **~$20.50** | With video animations |

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Database commands
npm run db:push      # Push schema to database
npm run db:studio    # Open Drizzle Studio
```

## API Endpoints

- `GET/POST /api/children` - List/create child profiles
- `DELETE /api/children/[id]` - Delete child profile
- `POST /api/children/photos` - Upload reference photo
- `DELETE /api/children/photos/[id]` - Delete photo
- `GET/POST /api/stories` - List/create storybooks
- `GET /api/stories/[id]` - Get story details
- `GET /api/uploads/[...path]` - Serve uploaded files

## Roadmap

### Phase 2
- [ ] Multiple story templates
- [ ] Page-level regeneration
- [ ] Text editing
- [ ] Print-on-demand integration

### Phase 3
- [ ] Collaborative stories
- [ ] Story continuation
- [ ] Gift/sharing features
- [ ] Subscription model

## License

MIT
