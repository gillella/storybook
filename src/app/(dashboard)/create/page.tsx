"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Users,
  BookOpen,
  MessageSquare,
  Loader2,
  Calendar,
  Cake,
  Zap,
  Waves,
} from "lucide-react";
import {
  STORY_TEMPLATES,
  type Child,
  type StoryTemplate,
} from "@/types";
import { toast } from "sonner";

type WizardStep = "children" | "template" | "questions" | "review";

const STEPS: WizardStep[] = ["children", "template", "questions", "review"];

// Helper to get template icon component
const getTemplateIcon = (iconName: string, className: string = "h-5 w-5") => {
  const icons: Record<string, React.ReactNode> = {
    calendar: <Calendar className={className} />,
    cake: <Cake className={className} />,
    zap: <Zap className={className} />,
    sparkles: <Sparkles className={className} />,
    waves: <Waves className={className} />,
  };
  return icons[iconName] || <BookOpen className={className} />;
};

export default function CreateStoryPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<WizardStep>("children");
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChildren, setSelectedChildren] = useState<string[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState(
    STORY_TEMPLATES[0].id
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    async function fetchChildren() {
      try {
        const response = await fetch("/api/children");
        if (response.ok) {
          const data = await response.json();
          setChildren(data);
        }
      } catch (error) {
        console.error("Failed to fetch children:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchChildren();
  }, []);

  const stepIndex = STEPS.indexOf(currentStep);
  const progress = ((stepIndex + 1) / STEPS.length) * 100;

  const canProceed = () => {
    switch (currentStep) {
      case "children":
        return selectedChildren.length > 0;
      case "template":
        return !!selectedTemplate;
      case "questions":
        return Object.keys(answers).length >= 3; // At least 3 answers
      case "review":
        return true;
      default:
        return false;
    }
  };

  const goNext = () => {
    const idx = STEPS.indexOf(currentStep);
    if (idx < STEPS.length - 1) {
      setCurrentStep(STEPS[idx + 1]);
    }
  };

  const goBack = () => {
    const idx = STEPS.indexOf(currentStep);
    if (idx > 0) {
      setCurrentStep(STEPS[idx - 1]);
    }
  };

  const toggleChild = (childId: string) => {
    setSelectedChildren((prev) =>
      prev.includes(childId)
        ? prev.filter((id) => id !== childId)
        : [...prev, childId]
    );
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const response = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          childrenIds: selectedChildren,
          template: selectedTemplate,
          answers,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create story");
      }

      const story = await response.json();
      toast.success("Story creation started!");
      router.push(`/book/${story.id}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create story"
      );
      setGenerating(false);
    }
  };

  const selectedChildrenData = children.filter((c) =>
    selectedChildren.includes(c.id)
  );

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold">Create Your Story</h1>
          <span className="text-sm text-muted-foreground">
            Step {stepIndex + 1} of {STEPS.length}
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Step Content */}
      <Card className="mb-6">
        {currentStep === "children" && (
          <>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Select Children
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : children.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">
                    No children added yet. Add a child profile first.
                  </p>
                  <Button onClick={() => router.push("/children")}>
                    Add Child Profile
                  </Button>
                </div>
              ) : (
                <div className="grid gap-4">
                  {children.map((child) => (
                    <div
                      key={child.id}
                      onClick={() => toggleChild(child.id)}
                      className={`flex items-center gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                        selectedChildren.includes(child.id)
                          ? "border-primary bg-primary/5"
                          : "border-muted hover:border-primary/50"
                      }`}
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center flex-shrink-0">
                        {child.referencePhotos &&
                        child.referencePhotos.length > 0 ? (
                          <img
                            src={child.referencePhotos[0].fileUrl}
                            alt={child.name}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <Users className="h-6 w-6 text-primary/50" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{child.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {child.age} years old
                          {child.referencePhotos &&
                            ` • ${child.referencePhotos.length} photos`}
                        </p>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          selectedChildren.includes(child.id)
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted"
                        }`}
                      >
                        {selectedChildren.includes(child.id) && (
                          <Check className="h-4 w-4" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </>
        )}

        {currentStep === "template" && (
          <>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Choose Story Template
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                {STORY_TEMPLATES.map((template) => (
                  <div
                    key={template.id}
                    onClick={() => {
                      setSelectedTemplate(template.id);
                      setAnswers({}); // Reset answers when template changes
                    }}
                    className={`p-5 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                      selectedTemplate === template.id
                        ? "border-primary bg-primary/5 shadow-md"
                        : "border-muted hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          selectedTemplate === template.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {getTemplateIcon(template.icon)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-semibold">{template.name}</h3>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                              selectedTemplate === template.id
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-muted"
                            }`}
                          >
                            {selectedTemplate === template.id && (
                              <Check className="h-3 w-3" />
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {template.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </>
        )}

        {currentStep === "questions" && (
          <>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                {STORY_TEMPLATES.find((t) => t.id === selectedTemplate)?.name === "Birthday Hero"
                  ? "Birthday Details"
                  : STORY_TEMPLATES.find((t) => t.id === selectedTemplate)?.name === "Superhero Adventure"
                  ? "Hero Profile"
                  : STORY_TEMPLATES.find((t) => t.id === selectedTemplate)?.name === "Magical Journey"
                  ? "Magical Details"
                  : STORY_TEMPLATES.find((t) => t.id === selectedTemplate)?.name === "Ocean Explorer"
                  ? "Ocean Adventure Details"
                  : "Share Their Memories"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6">
                Tell us about {selectedChildrenData.map((c) => c.name).join(" and ")}.
                These details will shape their personalized story.
              </p>
              <div className="space-y-6">
                {STORY_TEMPLATES.find((t) => t.id === selectedTemplate)?.questions.map((q) => (
                  <div key={q.id} className="space-y-2">
                    <Label htmlFor={q.id}>{q.question}</Label>
                    <Textarea
                      id={q.id}
                      value={answers[q.id] || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      placeholder={q.placeholder}
                      rows={3}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </>
        )}

        {currentStep === "review" && (
          <>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Review & Generate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">
                    Children
                  </h4>
                  <div className="flex gap-2">
                    {selectedChildrenData.map((child) => (
                      <Badge key={child.id} variant="secondary">
                        {child.name}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">
                    Template
                  </h4>
                  <p>
                    {
                      STORY_TEMPLATES.find((t) => t.id === selectedTemplate)
                        ?.name
                    }
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">
                    Memories Shared
                  </h4>
                  <ul className="space-y-2">
                    {Object.entries(answers)
                      .filter(([_, v]) => v.trim())
                      .map(([key, value]) => {
                        const question = QUESTIONNAIRE_QUESTIONS.find(
                          (q) => q.id === key
                        );
                        return (
                          <li key={key} className="text-sm">
                            <span className="font-medium">
                              {question?.question}
                            </span>
                            <p className="text-muted-foreground mt-1">
                              {value}
                            </p>
                          </li>
                        );
                      })}
                  </ul>
                </div>

                <div className="bg-primary/5 rounded-lg p-4">
                  <h4 className="font-medium mb-2">What happens next?</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>1. AI generates a personalized story (~1 minute)</li>
                    <li>2. Illustrations are created for each page (~3-5 minutes)</li>
                    <li>3. Video scenes are generated for key moments (~5-10 minutes)</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </>
        )}
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={goBack}
          disabled={stepIndex === 0}
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        {currentStep === "review" ? (
          <Button onClick={handleGenerate} disabled={generating}>
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating Story...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate Story
              </>
            )}
          </Button>
        ) : (
          <Button onClick={goNext} disabled={!canProceed()}>
            Next
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
}
