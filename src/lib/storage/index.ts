import * as fs from "fs";
import * as path from "path";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");

export function ensureUploadsDir(): void {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function getChildPhotosDir(childId: string): string {
  const dir = path.join(UPLOADS_DIR, "children", childId);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function getGeneratedDir(storyId: string): string {
  const dir = path.join(UPLOADS_DIR, "generated", storyId);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export async function saveUploadedFile(
  file: File,
  childId: string
): Promise<{ filePath: string; fileName: string }> {
  const dir = getChildPhotosDir(childId);
  const fileName = `${Date.now()}-${file.name}`;
  const filePath = path.join(dir, fileName);

  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(filePath, buffer);

  return { filePath, fileName };
}

export function getFileUrl(filePath: string): string {
  // In development, serve files from /api/uploads route
  const relativePath = filePath.replace(UPLOADS_DIR, "").replace(/^\//, "");
  return `/api/uploads/${relativePath}`;
}

export function deleteFile(filePath: string): void {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

export function getFilePath(fileUrl: string): string {
  const relativePath = fileUrl.replace("/api/uploads/", "");
  return path.join(UPLOADS_DIR, relativePath);
}
