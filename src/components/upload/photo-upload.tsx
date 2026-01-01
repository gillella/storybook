"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Upload, X, Image as ImageIcon, Check } from "lucide-react";
import type { ReferencePhoto } from "@/types";

interface PhotoUploadProps {
  childId: string;
  existingPhotos: ReferencePhoto[];
  onSuccess: () => void;
}

export function PhotoUpload({
  childId,
  existingPhotos,
  onSuccess,
}: PhotoUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const onDrop = useCallback((acceptedFiles: File[]) => {
    // Filter for images only
    const imageFiles = acceptedFiles.filter((file) =>
      file.type.startsWith("image/")
    );

    if (imageFiles.length !== acceptedFiles.length) {
      setError("Some files were skipped. Only images are allowed.");
    }

    setFiles((prev) => [...prev, ...imageFiles]);

    // Create previews
    imageFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setPreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp"],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setUploading(true);
    setError("");
    setProgress(0);

    try {
      const totalFiles = files.length;
      let uploaded = 0;

      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("childId", childId);

        const response = await fetch("/api/children/photos", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Failed to upload photo");
        }

        uploaded++;
        setProgress(Math.round((uploaded / totalFiles) * 100));
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteExisting = async (photoId: string) => {
    try {
      const response = await fetch(`/api/children/photos/${photoId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        onSuccess();
      }
    } catch (err) {
      setError("Failed to delete photo");
    }
  };

  const totalPhotos = existingPhotos.length + files.length;
  const canUploadMore = totalPhotos < 10;

  return (
    <div className="space-y-6">
      {/* Existing photos */}
      {existingPhotos.length > 0 && (
        <div>
          <h4 className="text-sm font-medium mb-3">
            Uploaded Photos ({existingPhotos.length})
          </h4>
          <div className="grid grid-cols-4 gap-3">
            {existingPhotos.map((photo) => (
              <div key={photo.id} className="relative group">
                <img
                  src={photo.fileUrl}
                  alt="Reference"
                  className="w-full aspect-square object-cover rounded-lg"
                />
                <button
                  onClick={() => handleDeleteExisting(photo.id)}
                  className="absolute top-1 right-1 w-6 h-6 bg-destructive text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New photos to upload */}
      {files.length > 0 && (
        <div>
          <h4 className="text-sm font-medium mb-3">
            New Photos ({files.length})
          </h4>
          <div className="grid grid-cols-4 gap-3">
            {previews.map((preview, index) => (
              <div key={index} className="relative group">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full aspect-square object-cover rounded-lg"
                />
                <button
                  onClick={() => removeFile(index)}
                  className="absolute top-1 right-1 w-6 h-6 bg-destructive text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dropzone */}
      {canUploadMore && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-primary/50"
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            {isDragActive
              ? "Drop photos here..."
              : "Drag & drop photos, or click to select"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            PNG, JPG, WEBP up to 10MB each. {10 - totalPhotos} more allowed.
          </p>
        </div>
      )}

      {/* Tips */}
      <div className="bg-muted/50 rounded-lg p-4">
        <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
          <ImageIcon className="h-4 w-4" />
          Tips for best results
        </h4>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>
            <Check className="h-3 w-3 inline mr-1" />
            Include photos from different angles
          </li>
          <li>
            <Check className="h-3 w-3 inline mr-1" />
            Use well-lit, clear photos
          </li>
          <li>
            <Check className="h-3 w-3 inline mr-1" />
            Show different expressions and outfits
          </li>
          <li>
            <Check className="h-3 w-3 inline mr-1" />
            5-10 photos works best for character consistency
          </li>
        </ul>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {uploading && (
        <div className="space-y-2">
          <Progress value={progress} />
          <p className="text-sm text-muted-foreground text-center">
            Uploading... {progress}%
          </p>
        </div>
      )}

      {files.length > 0 && !uploading && (
        <Button onClick={handleUpload} className="w-full">
          Upload {files.length} Photo{files.length !== 1 ? "s" : ""}
        </Button>
      )}
    </div>
  );
}
