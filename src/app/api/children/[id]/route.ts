import { NextRequest, NextResponse } from "next/server";
import { db, children, referencePhotos } from "@/lib/db";
import { eq } from "drizzle-orm";
import { deleteFile } from "@/lib/storage";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const child = await db.query.children.findFirst({
      where: eq(children.id, id),
      with: {
        referencePhotos: true,
      },
    });

    if (!child) {
      return NextResponse.json({ error: "Child not found" }, { status: 404 });
    }

    return NextResponse.json(child);
  } catch (error) {
    console.error("Failed to fetch child:", error);
    return NextResponse.json(
      { error: "Failed to fetch child" },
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

    // First, get all photos to delete files
    const photos = await db.query.referencePhotos.findMany({
      where: eq(referencePhotos.childId, id),
    });

    // Delete photo files
    for (const photo of photos) {
      try {
        deleteFile(photo.filePath);
      } catch (e) {
        console.error("Failed to delete file:", photo.filePath);
      }
    }

    // Delete from database (cascade will handle photos)
    await db.delete(children).where(eq(children.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete child:", error);
    return NextResponse.json(
      { error: "Failed to delete child" },
      { status: 500 }
    );
  }
}
