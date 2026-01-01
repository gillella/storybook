import { NextRequest, NextResponse } from "next/server";
import { db, storyBooks, storyChildren, children, pages } from "@/lib/db";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

const DEFAULT_USER_ID = "default-user";

export async function GET() {
  try {
    const result = await db.query.storyBooks.findMany({
      where: eq(storyBooks.userId, DEFAULT_USER_ID),
      with: {
        storyChildren: {
          with: {
            child: true,
          },
        },
        pages: true,
      },
      orderBy: (storyBooks, { desc }) => [desc(storyBooks.createdAt)],
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to fetch stories:", error);
    return NextResponse.json(
      { error: "Failed to fetch stories" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { childrenIds, template, answers } = body;

    if (!childrenIds || childrenIds.length === 0) {
      return NextResponse.json(
        { error: "At least one child is required" },
        { status: 400 }
      );
    }

    // Create story
    const storyId = uuidv4();
    await db.insert(storyBooks).values({
      id: storyId,
      userId: DEFAULT_USER_ID,
      template: template || "year_of_adventures",
      questionnaireAnswers: answers || {},
      status: "generating",
    });

    // Link children to story
    for (const childId of childrenIds) {
      await db.insert(storyChildren).values({
        id: uuidv4(),
        storyId,
        childId,
        role: "hero",
      });
    }

    // Start generation in background
    // In a real app, this would use a job queue
    generateStoryAsync(storyId).catch(console.error);

    const story = await db.query.storyBooks.findFirst({
      where: eq(storyBooks.id, storyId),
      with: {
        storyChildren: {
          with: {
            child: true,
          },
        },
      },
    });

    return NextResponse.json(story, { status: 201 });
  } catch (error) {
    console.error("Failed to create story:", error);
    return NextResponse.json(
      { error: "Failed to create story" },
      { status: 500 }
    );
  }
}

async function generateStoryAsync(storyId: string) {
  try {
    // Import AI modules
    const { generateStoryText } = await import("@/lib/ai/gemini");
    const { generateIllustrationWithConsistency } = await import(
      "@/lib/ai/nano-banana"
    );
    const { generateSceneVideo } = await import("@/lib/ai/veo");

    // Get story with children
    const story = await db.query.storyBooks.findFirst({
      where: eq(storyBooks.id, storyId),
      with: {
        storyChildren: {
          with: {
            child: {
              with: {
                referencePhotos: true,
              },
            },
          },
        },
      },
    });

    if (!story) {
      throw new Error("Story not found");
    }

    // Prepare children data for story generation
    const childrenData = story.storyChildren.map((sc) => ({
      name: sc.child.name,
      age: sc.child.age,
      personality: sc.child.personality || [],
      role: sc.role,
    }));

    // Generate story text
    console.log("Generating story text...");
    const generatedStory = await generateStoryText({
      children: childrenData,
      template: story.template,
      answers: story.questionnaireAnswers || {},
    });

    // Update story with generated content
    await db
      .update(storyBooks)
      .set({
        title: generatedStory.title,
        generatedStory,
      })
      .where(eq(storyBooks.id, storyId));

    // Create page records
    for (const page of generatedStory.pages) {
      await db.insert(pages).values({
        id: uuidv4(),
        storyId,
        pageNumber: page.pageNumber,
        textContent: page.text,
        illustrationPrompt: page.sceneDescription,
        hasVideo: page.hasVideo,
        videoPrompt: page.videoDescription,
      });
    }

    // Get all reference photos for children
    const allReferencePhotos = story.storyChildren.flatMap(
      (sc) => sc.child.referencePhotos?.map((p) => p.filePath) || []
    );

    // Get the primary child for illustration
    const primaryChild = story.storyChildren[0]?.child;

    // Generate illustrations for each page
    console.log("Generating illustrations...");
    const storyPages = await db.query.pages.findMany({
      where: eq(pages.storyId, storyId),
      orderBy: (pages, { asc }) => [asc(pages.pageNumber)],
    });

    for (const page of storyPages) {
      try {
        console.log(`Generating illustration for page ${page.pageNumber}...`);
        const illustrationUrl = await generateIllustrationWithConsistency(
          page.illustrationPrompt || "",
          primaryChild?.name || "the child",
          allReferencePhotos,
          page.pageNumber,
          storyId
        );

        await db
          .update(pages)
          .set({ illustrationUrl: `/api/uploads/generated/${storyId}/page-${page.pageNumber}.png` })
          .where(eq(pages.id, page.id));
      } catch (error) {
        console.error(
          `Failed to generate illustration for page ${page.pageNumber}:`,
          error
        );
      }
    }

    // Generate videos for pages marked with hasVideo
    console.log("Generating videos...");
    const videoPagesData = storyPages.filter((p) => p.hasVideo);

    for (const page of videoPagesData) {
      try {
        console.log(`Generating video for page ${page.pageNumber}...`);
        const illustrationPath = `${process.cwd()}/uploads/generated/${storyId}/page-${page.pageNumber}.png`;

        const videoUrl = await generateSceneVideo(
          page.illustrationPrompt || "",
          page.videoPrompt || "",
          illustrationPath,
          page.pageNumber,
          storyId
        );

        await db
          .update(pages)
          .set({ videoUrl: `/api/uploads/generated/${storyId}/video-page-${page.pageNumber}.mp4` })
          .where(eq(pages.id, page.id));
      } catch (error) {
        console.error(
          `Failed to generate video for page ${page.pageNumber}:`,
          error
        );
      }
    }

    // Mark story as completed
    await db
      .update(storyBooks)
      .set({
        status: "completed",
        completedAt: new Date(),
      })
      .where(eq(storyBooks.id, storyId));

    console.log("Story generation completed!");
  } catch (error) {
    console.error("Story generation failed:", error);
    await db
      .update(storyBooks)
      .set({ status: "failed" })
      .where(eq(storyBooks.id, storyId));
  }
}
