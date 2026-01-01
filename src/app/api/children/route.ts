import { NextRequest, NextResponse } from "next/server";
import { db, children, referencePhotos } from "@/lib/db";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

// For now, use a default user ID (in production, get from auth)
const DEFAULT_USER_ID = "default-user";

// Ensure default user exists
async function ensureDefaultUser() {
  const { users } = await import("@/lib/db");
  const existing = await db.query.users.findFirst({
    where: eq(users.id, DEFAULT_USER_ID),
  });
  if (!existing) {
    await db.insert(users).values({
      id: DEFAULT_USER_ID,
      email: "default@example.com",
      name: "Default User",
    });
  }
}

export async function GET() {
  try {
    await ensureDefaultUser();

    const result = await db.query.children.findMany({
      where: eq(children.userId, DEFAULT_USER_ID),
      with: {
        referencePhotos: true,
      },
      orderBy: (children, { desc }) => [desc(children.createdAt)],
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to fetch children:", error);
    return NextResponse.json(
      { error: "Failed to fetch children" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureDefaultUser();

    const body = await request.json();
    const { name, age, personality } = body;

    if (!name || typeof age !== "number") {
      return NextResponse.json(
        { error: "Name and age are required" },
        { status: 400 }
      );
    }

    const id = uuidv4();
    await db.insert(children).values({
      id,
      userId: DEFAULT_USER_ID,
      name,
      age,
      personality: personality || [],
    });

    const newChild = await db.query.children.findFirst({
      where: eq(children.id, id),
      with: {
        referencePhotos: true,
      },
    });

    return NextResponse.json(newChild, { status: 201 });
  } catch (error) {
    console.error("Failed to create child:", error);
    return NextResponse.json(
      { error: "Failed to create child" },
      { status: 500 }
    );
  }
}
