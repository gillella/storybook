"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Play,
  Pause,
  Loader2,
  BookOpen,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import type { StoryBook, Page } from "@/types";
import Link from "next/link";

interface BookViewerProps {
  params: Promise<{ id: string }>;
}

export default function BookViewer({ params }: BookViewerProps) {
  const { id } = use(params);
  const router = useRouter();
  const [story, setStory] = useState<StoryBook | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const fetchStory = async () => {
    try {
      const response = await fetch(`/api/stories/${id}`);
      if (response.ok) {
        const data = await response.json();
        setStory(data);
      }
    } catch (error) {
      console.error("Failed to fetch story:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStory();

    // Poll for updates if generating
    const interval = setInterval(() => {
      if (story?.status === "generating") {
        fetchStory();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [id, story?.status]);

  const pages = story?.pages || [];
  const page = pages[currentPage];

  const goNext = () => {
    if (currentPage < pages.length - 1) {
      setCurrentPage(currentPage + 1);
      setIsPlaying(false);
    }
  };

  const goPrev = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
      setIsPlaying(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-[500px] w-full rounded-xl" />
      </div>
    );
  }

  if (!story) {
    return (
      <div className="max-w-4xl mx-auto text-center py-20">
        <BookOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Story Not Found</h2>
        <p className="text-muted-foreground mb-6">
          This story doesn't exist or has been deleted.
        </p>
        <Link href="/books">
          <Button>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to My Books
          </Button>
        </Link>
      </div>
    );
  }

  // Show generating state
  if (story.status === "generating") {
    const completedPages = pages.filter((p) => p.illustrationUrl).length;
    const totalPages = story.generatedStory?.pages?.length || 12;
    const progress = Math.round((completedPages / totalPages) * 100);

    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="mb-8">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Creating Your Story</h2>
          <p className="text-muted-foreground">
            {story.title || "Your personalized storybook"} is being generated...
          </p>
        </div>

        <div className="space-y-4 mb-8">
          <Progress value={progress} className="h-3" />
          <p className="text-sm text-muted-foreground">
            {completedPages} of {totalPages} illustrations completed
          </p>
        </div>

        <div className="bg-muted/50 rounded-lg p-6 text-left max-w-md mx-auto">
          <h4 className="font-medium mb-3">What's happening:</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              {story.generatedStory ? (
                <Badge variant="default" className="bg-green-500">Done</Badge>
              ) : (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Writing the story
            </li>
            <li className="flex items-center gap-2">
              {completedPages === totalPages ? (
                <Badge variant="default" className="bg-green-500">Done</Badge>
              ) : completedPages > 0 ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Badge variant="outline">Pending</Badge>
              )}
              Creating illustrations
            </li>
            <li className="flex items-center gap-2">
              <Badge variant="outline">Pending</Badge>
              Generating video scenes
            </li>
          </ul>
        </div>

        <Button
          variant="outline"
          onClick={fetchStory}
          className="mt-6"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Status
        </Button>
      </div>
    );
  }

  // Show failed state
  if (story.status === "failed") {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <BookOpen className="h-10 w-10 text-destructive" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Generation Failed</h2>
        <p className="text-muted-foreground mb-6">
          Something went wrong while creating your story. Please try again.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/books">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to My Books
            </Button>
          </Link>
          <Link href="/create">
            <Button>Try Again</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Show completed book
  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link
            href="/books"
            className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Books
          </Link>
          <h1 className="text-2xl font-bold">{story.title}</h1>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Download PDF
        </Button>
      </div>

      {/* Book Viewer */}
      <Card className="overflow-hidden">
        <div className="relative aspect-[4/3] bg-gradient-to-br from-purple-50 to-pink-50">
          {page?.illustrationUrl ? (
            <img
              src={page.illustrationUrl}
              alt={`Page ${currentPage + 1}`}
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <BookOpen className="h-20 w-20 text-primary/20" />
            </div>
          )}

          {/* Video overlay button */}
          {page?.hasVideo && page?.videoUrl && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Button
                size="lg"
                className="rounded-full w-16 h-16"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? (
                  <Pause className="h-8 w-8" />
                ) : (
                  <Play className="h-8 w-8 ml-1" />
                )}
              </Button>
            </div>
          )}

          {/* Video player */}
          {isPlaying && page?.videoUrl && (
            <video
              src={page.videoUrl}
              autoPlay
              controls
              className="absolute inset-0 w-full h-full object-contain bg-black"
              onEnded={() => setIsPlaying(false)}
            />
          )}
        </div>

        {/* Text content */}
        <div className="p-8 bg-white">
          <p className="text-xl leading-relaxed text-center max-w-2xl mx-auto">
            {page?.textContent}
          </p>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between px-8 py-4 bg-muted/30 border-t">
          <Button
            variant="outline"
            onClick={goPrev}
            disabled={currentPage === 0}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          <div className="flex items-center gap-2">
            {pages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentPage(idx)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  idx === currentPage
                    ? "bg-primary"
                    : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>

          <Button
            variant="outline"
            onClick={goNext}
            disabled={currentPage === pages.length - 1}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </Card>

      {/* Page indicator */}
      <p className="text-center text-sm text-muted-foreground mt-4">
        Page {currentPage + 1} of {pages.length}
      </p>
    </div>
  );
}
