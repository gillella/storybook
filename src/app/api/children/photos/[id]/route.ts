import { NextRequest, NextResponse } from "next/server";
import { db, referencePhotos } from "@/lib/db";
import { eq } from "drizzle-orm";
import { deleteFile } from "@/lib/storage";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Get photo to delete file
    const photo = await db.query.referencePhotos.findFirst({
      where: eq(referencePhotos.id, id),
    });

    if (!photo) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    // Delete file
    try {
      deleteFile(photo.filePath);
    } catch (e) {
      console.error("Failed to delete file:", photo.filePath);
    }

    // Delete from database
    await db.delete(referencePhotos).where(eq(referencePhotos.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete photo:", error);
    return NextResponse.json(
      { error: "Failed to delete photo" },
      { status: 500 }
    );
  }
}
