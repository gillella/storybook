"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { BookOpen, Users, Plus, Home } from "lucide-react";

export function Header() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <BookOpen className="h-8 w-8 text-primary" />
          <span className="font-bold text-xl">Our Story Books</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <Link href="/books">
            <Button
              variant={isActive("/books") ? "secondary" : "ghost"}
              size="sm"
            >
              <Home className="h-4 w-4 mr-2" />
              My Books
            </Button>
          </Link>
          <Link href="/children">
            <Button
              variant={isActive("/children") ? "secondary" : "ghost"}
              size="sm"
            >
              <Users className="h-4 w-4 mr-2" />
              Children
            </Button>
          </Link>
          <Link href="/create">
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              New Story
            </Button>
          </Link>
        </nav>

        {/* Mobile nav */}
        <nav className="md:hidden flex items-center gap-2">
          <Link href="/books">
            <Button variant="ghost" size="icon">
              <Home className="h-5 w-5" />
            </Button>
          </Link>
          <Link href="/children">
            <Button variant="ghost" size="icon">
              <Users className="h-5 w-5" />
            </Button>
          </Link>
          <Link href="/create">
            <Button size="icon">
              <Plus className="h-5 w-5" />
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
