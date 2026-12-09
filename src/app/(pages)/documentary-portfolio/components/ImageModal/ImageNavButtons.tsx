"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ImageNavButtonsProps {
  onPrev?: () => void;
  onNext?: () => void;
}

export function ImageNavButtons({ onPrev, onNext }: ImageNavButtonsProps) {
  if (!onPrev && !onNext) return null;

  return (
    <div className="flex w-full justify-between gap-2">
      {onPrev && (
        <button
          onClick={onPrev}
          className="button-style flex h-5 flex-1 items-center justify-center p-0"
          aria-label="Previous image"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}
      {onNext && (
        <button
          onClick={onNext}
          className="button-style flex h-5 flex-1 items-center justify-center p-0"
          aria-label="Next image"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
