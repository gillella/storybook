"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { PERSONALITY_TRAITS } from "@/types";

interface ChildFormProps {
  onSuccess: () => void;
}

export function ChildForm({ onSuccess }: ChildFormProps) {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [selectedTraits, setSelectedTraits] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleTrait = (trait: string) => {
    setSelectedTraits((prev) =>
      prev.includes(trait) ? prev.filter((t) => t !== trait) : [...prev, trait]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 0 || ageNum > 18) {
      setError("Please enter a valid age (0-18)");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/children", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          age: ageNum,
          personality: selectedTraits,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create child profile");
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter child's name"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="age">Age</Label>
        <Input
          id="age"
          type="number"
          min="0"
          max="18"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          placeholder="Enter age"
        />
      </div>

      <div className="space-y-2">
        <Label>Personality Traits (select up to 5)</Label>
        <p className="text-sm text-muted-foreground">
          These help create a more personalized story
        </p>
        <div className="flex flex-wrap gap-2 mt-2">
          {PERSONALITY_TRAITS.map((trait) => (
            <Badge
              key={trait}
              variant={selectedTraits.includes(trait) ? "default" : "outline"}
              className="cursor-pointer capitalize"
              onClick={() => {
                if (
                  selectedTraits.length < 5 ||
                  selectedTraits.includes(trait)
                ) {
                  toggleTrait(trait);
                }
              }}
            >
              {trait}
            </Badge>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating..." : "Add Child"}
      </Button>
    </form>
  );
}
