"use client";

import { Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toggleFavorite, useFavorites } from "@/lib/storage";
import { cn } from "@/lib/utils";

/** Stars or unstars a tool; favorites live in this browser only. */
export const FavoriteButton = ({ slug }: { slug: string }) => {
  const favorite = useFavorites().includes(slug);

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => toggleFavorite(slug)}
      aria-pressed={favorite}
    >
      <Star
        className={cn(favorite && "fill-accent-bright text-accent-bright")}
        aria-hidden="true"
      />
      {favorite ? "Saved" : "Save"}
    </Button>
  );
};
