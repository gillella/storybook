import { NextRequest, NextResponse } from "next/server";
import { db, storyBooks, pages } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const story = await db.query.storyBooks.findFirst({
      where: eq(storyBooks.id, id),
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
        pages: {
          orderBy: (pages, { asc }) => [asc(pages.pageNumber)],
        },
      },
    });

    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    return NextResponse.json(story);
  } catch (error) {
    console.error("Failed to fetch story:", error);
    return NextResponse.json(
      { error: "Failed to fetch story" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await db.delete(storyBooks).where(eq(storyBooks.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete story:", error);
    return NextResponse.json(
      { error: "Failed to delete story" },
      { status: 500 }
    );
  }
}
