import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Camera, Sparkles, Play, Download, Heart } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
        <div className="container mx-auto px-4 py-20 md:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur px-4 py-2 rounded-full text-sm text-muted-foreground mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              Powered by AI magic
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Turn Your Photos Into{" "}
              <span className="text-primary">Magical Storybooks</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Upload photos of your children, answer a few questions about their
              year, and watch as AI creates a fully illustrated storybook where
              they're the heroes of their own adventure.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/create">
                <Button size="lg" className="text-lg px-8">
                  <BookOpen className="mr-2 h-5 w-5" />
                  Create Your Story
                </Button>
              </Link>
              <Link href="/books">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  View Demo
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-purple-200 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-20 right-10 w-32 h-32 bg-pink-200 rounded-full blur-3xl opacity-50" />
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            How It Works
          </h2>
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            Create a personalized storybook in just three simple steps
          </p>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="relative overflow-hidden">
              <CardContent className="pt-8 pb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                  <Camera className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">1. Upload Photos</h3>
                <p className="text-muted-foreground">
                  Add 5-10 photos of your child. Our AI will learn their unique
                  features to create consistent illustrations.
                </p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardContent className="pt-8 pb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                  <Heart className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  2. Share Memories
                </h3>
                <p className="text-muted-foreground">
                  Answer a few questions about their adventures, proudest
                  moments, and dreams for the coming year.
                </p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardContent className="pt-8 pb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">3. Get Your Book</h3>
                <p className="text-muted-foreground">
                  Our AI creates illustrated pages and animated scenes. Download
                  as PDF or watch the videos come to life.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gradient-to-b from-white to-purple-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            What Makes It Special
          </h2>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Character Consistency</h3>
                <p className="text-muted-foreground text-sm">
                  Your child's face stays consistent across every illustration,
                  making the story truly personal.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Play className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Animated Scenes</h3>
                <p className="text-muted-foreground text-sm">
                  Key moments come to life with AI-generated video clips,
                  complete with sound and music.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Real Memories</h3>
                <p className="text-muted-foreground text-sm">
                  The story is crafted from your actual memories and adventures,
                  not generic templates.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Download className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Download & Print</h3>
                <p className="text-muted-foreground text-sm">
                  Get a high-quality PDF ready for printing, plus all video
                  clips to share with family.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Create Magic?
          </h2>
          <p className="text-lg opacity-90 mb-8 max-w-xl mx-auto">
            Start creating your personalized storybook today. It only takes a
            few minutes to set up.
          </p>
          <Link href="/create">
            <Button
              size="lg"
              variant="secondary"
              className="text-lg px-8"
            >
              Get Started Free
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-gray-50 border-t">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Made with love for families everywhere</p>
        </div>
      </footer>
    </div>
  );
}
