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
  Check,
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
    const completedIllustrations = pages.filter((p) => p.illustrationUrl).length;
    const totalPages = story.generatedStory?.pages?.length || 12;
    const videoPagesExpected = story.generatedStory?.pages?.filter((p) => p.hasVideo).length || 4;
    const completedVideos = pages.filter((p) => p.hasVideo && p.videoUrl).length;

    // Determine current phase
    const storyDone = !!story.generatedStory;
    const illustrationsDone = completedIllustrations === totalPages;
    const videosDone = completedVideos === videoPagesExpected;

    // Calculate overall progress (story: 10%, illustrations: 60%, videos: 30%)
    const storyProgress = storyDone ? 10 : 0;
    const illustrationProgress = (completedIllustrations / totalPages) * 60;
    const videoProgress = illustrationsDone ? (completedVideos / videoPagesExpected) * 30 : 0;
    const overallProgress = Math.round(storyProgress + illustrationProgress + videoProgress);

    // Determine what's currently being worked on
    const currentPhase = !storyDone
      ? "story"
      : !illustrationsDone
      ? "illustrations"
      : "videos";

    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="mb-8">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 relative">
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
            <div className="absolute -bottom-1 -right-1 bg-background rounded-full px-2 py-0.5 text-xs font-medium border">
              {overallProgress}%
            </div>
          </div>
          <h2 className="text-2xl font-bold mb-2">Creating Your Story</h2>
          <p className="text-muted-foreground">
            {story.title || "Your personalized storybook"} is being generated...
          </p>
        </div>

        <div className="space-y-2 mb-8">
          <Progress value={overallProgress} className="h-3" />
          <p className="text-sm text-muted-foreground">
            {currentPhase === "story" && "Writing your personalized story..."}
            {currentPhase === "illustrations" && `Creating illustrations (${completedIllustrations}/${totalPages})...`}
            {currentPhase === "videos" && `Generating video scenes (${completedVideos}/${videoPagesExpected})...`}
          </p>
        </div>

        <div className="bg-muted/50 rounded-lg p-6 text-left max-w-md mx-auto">
          <h4 className="font-medium mb-4">Generation Progress:</h4>
          <ul className="space-y-4 text-sm">
            {/* Story Writing */}
            <li className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                {storyDone ? (
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                    <Loader2 className="h-4 w-4 text-primary animate-spin" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className={storyDone ? "text-foreground font-medium" : "text-foreground"}>
                    Writing the story
                  </span>
                  {storyDone && <Badge variant="outline" className="text-green-600 border-green-600">Complete</Badge>}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Crafting a personalized narrative
                </p>
              </div>
            </li>

            {/* Illustrations */}
            <li className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                {illustrationsDone ? (
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                ) : storyDone && completedIllustrations > 0 ? (
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                    <Loader2 className="h-4 w-4 text-primary animate-spin" />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground/40" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className={illustrationsDone || (storyDone && completedIllustrations > 0) ? "text-foreground font-medium" : "text-muted-foreground"}>
                    Creating illustrations
                  </span>
                  {illustrationsDone ? (
                    <Badge variant="outline" className="text-green-600 border-green-600">Complete</Badge>
                  ) : storyDone && completedIllustrations > 0 ? (
                    <Badge variant="secondary">{completedIllustrations}/{totalPages}</Badge>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Generating beautiful artwork for each page
                </p>
                {storyDone && !illustrationsDone && completedIllustrations > 0 && (
                  <Progress value={(completedIllustrations / totalPages) * 100} className="h-1.5 mt-2" />
                )}
              </div>
            </li>

            {/* Videos */}
            <li className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                {videosDone ? (
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                ) : illustrationsDone && completedVideos > 0 ? (
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                    <Loader2 className="h-4 w-4 text-primary animate-spin" />
                  </div>
                ) : illustrationsDone ? (
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                    <Loader2 className="h-4 w-4 text-primary animate-spin" />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground/40" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className={videosDone || illustrationsDone ? "text-foreground font-medium" : "text-muted-foreground"}>
                    Generating video scenes
                  </span>
                  {videosDone ? (
                    <Badge variant="outline" className="text-green-600 border-green-600">Complete</Badge>
                  ) : illustrationsDone ? (
                    <Badge variant="secondary">{completedVideos}/{videoPagesExpected}</Badge>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Animating key moments in your story
                </p>
                {illustrationsDone && !videosDone && (
                  <Progress value={(completedVideos / videoPagesExpected) * 100} className="h-1.5 mt-2" />
                )}
              </div>
            </li>
          </ul>
        </div>

        <div className="flex items-center justify-center gap-4 mt-6">
          <Button
            variant="outline"
            onClick={fetchStory}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Status
          </Button>
          <Link href="/books">
            <Button variant="ghost">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Books
            </Button>
          </Link>
        </div>

        <p className="text-xs text-muted-foreground mt-6">
          This page refreshes automatically every 5 seconds
        </p>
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
