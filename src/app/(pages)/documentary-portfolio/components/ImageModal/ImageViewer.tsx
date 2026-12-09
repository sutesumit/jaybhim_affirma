"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { GalleryImage } from "../../imageList";
import { GalleryImageViewport } from "../GalleryImageViewport";

const imageVariants = {
  center: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
  },
  exit: (currentDirection: number) => ({
    opacity: 0.65,
    x: currentDirection >= 0 ? "-100%" : "100%",
    filter: "blur(6px)",
  }),
};

interface ImageViewerProps {
  image: GalleryImage;
  onPrev?: () => void;
  onNext?: () => void;
  direction: number;
  showBuyForm?: boolean;
}

export function ImageViewer({
  image,
  onPrev,
  onNext,
  direction,
  showBuyForm,
}: ImageViewerProps) {
  const initialRotation = React.useMemo(() => {
    const val = Math.random() * 10 - 5;
    return val;
  }, []);

  return (
    <div>
      <div
        className={cn(
          "relative h-[42vh] w-full overflow-hidden rounded-sm glass-hover sm:h-[50vh] md:h-[58vh]",
          showBuyForm && "lg:h-full",
        )}
      >
        <AnimatePresence mode="sync" initial={false} custom={direction}>
          <motion.div
            key={image.filename}
            custom={direction}
            variants={imageVariants}
            initial={{
              opacity: direction === 0 ? 1 : 0.65,
              x: 0,
              rotate: direction === 0 ? initialRotation : 0,
              filter: direction === 0 ? "blur(0px)" : "blur(6px)",
            }}
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <GalleryImageViewport image={image} fit="contain" priority />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
