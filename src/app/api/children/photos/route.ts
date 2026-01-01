import { NextRequest, NextResponse } from "next/server";
import { db, referencePhotos } from "@/lib/db";
import { saveUploadedFile, getFileUrl } from "@/lib/storage";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const childId = formData.get("childId") as string;

    if (!file || !childId) {
      return NextResponse.json(
        { error: "File and childId are required" },
        { status: 400 }
      );
    }

    // Save file to disk
    const { filePath, fileName } = await saveUploadedFile(file, childId);
    const fileUrl = getFileUrl(filePath);

    // Save to database
    const id = uuidv4();
    await db.insert(referencePhotos).values({
      id,
      childId,
      fileName,
      filePath,
      fileUrl,
      isPrimary: false,
    });

    const photo = await db.query.referencePhotos.findFirst({
      where: (photos, { eq }) => eq(photos.id, id),
    });

    return NextResponse.json(photo, { status: 201 });
  } catch (error) {
    console.error("Failed to upload photo:", error);
    return NextResponse.json(
      { error: "Failed to upload photo" },
      { status: 500 }
    );
  }
}
