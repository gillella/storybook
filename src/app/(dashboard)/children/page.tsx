"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, User, Camera, Trash2 } from "lucide-react";
import { ChildForm } from "@/components/wizard/child-form";
import { PhotoUpload } from "@/components/upload/photo-upload";
import type { Child, ReferencePhoto } from "@/types";
import { toast } from "sonner";

export default function ChildrenPage() {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false);

  const fetchChildren = async () => {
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
  };

  useEffect(() => {
    fetchChildren();
  }, []);

  const handleChildCreated = () => {
    setDialogOpen(false);
    fetchChildren();
    toast.success("Child profile created!");
  };

  const handlePhotosUploaded = () => {
    setPhotoDialogOpen(false);
    setSelectedChild(null);
    fetchChildren();
    toast.success("Photos uploaded successfully!");
  };

  const handleDelete = async (childId: string) => {
    if (!confirm("Are you sure you want to delete this child profile?")) return;

    try {
      const response = await fetch(`/api/children/${childId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        toast.success("Child profile deleted");
        fetchChildren();
      }
    } catch (error) {
      toast.error("Failed to delete child profile");
    }
  };

  if (loading) {
    return (
      <div>
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Children</h1>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2].map((i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <Skeleton className="h-24 w-24 rounded-full mx-auto mb-4" />
                <Skeleton className="h-6 w-1/2 mx-auto mb-2" />
                <Skeleton className="h-4 w-1/3 mx-auto" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Children</h1>
          <p className="text-muted-foreground mt-1">
            Add your children and upload their photos for personalized stories
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Child
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add a Child</DialogTitle>
            </DialogHeader>
            <ChildForm onSuccess={handleChildCreated} />
          </DialogContent>
        </Dialog>
      </div>

      {children.length === 0 ? (
        <Card className="p-12 text-center">
          <User className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">No children added yet</h2>
          <p className="text-muted-foreground mb-6">
            Add your children to start creating personalized stories
          </p>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Child
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add a Child</DialogTitle>
              </DialogHeader>
              <ChildForm onSuccess={handleChildCreated} />
            </DialogContent>
          </Dialog>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {children.map((child) => (
            <Card key={child.id} className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"
                onClick={() => handleDelete(child.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
              <CardContent className="pt-6 text-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center mx-auto mb-4">
                  {child.referencePhotos && child.referencePhotos.length > 0 ? (
                    <img
                      src={child.referencePhotos[0].fileUrl}
                      alt={child.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-12 w-12 text-primary/50" />
                  )}
                </div>
                <h3 className="font-semibold text-lg">{child.name}</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  {child.age} years old
                </p>
                <div className="flex flex-wrap gap-1 justify-center mb-4">
                  {child.personality?.slice(0, 3).map((trait) => (
                    <Badge key={trait} variant="secondary" className="text-xs">
                      {trait}
                    </Badge>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="justify-center border-t pt-4">
                <Dialog
                  open={photoDialogOpen && selectedChild?.id === child.id}
                  onOpenChange={(open) => {
                    setPhotoDialogOpen(open);
                    if (!open) setSelectedChild(null);
                  }}
                >
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedChild(child)}
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      {child.referencePhotos?.length || 0} Photos
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Photos of {child.name}</DialogTitle>
                    </DialogHeader>
                    <PhotoUpload
                      childId={child.id}
                      existingPhotos={child.referencePhotos || []}
                      onSuccess={handlePhotosUploaded}
                    />
                  </DialogContent>
                </Dialog>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
