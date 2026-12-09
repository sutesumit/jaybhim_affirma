"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Share2, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const MOTION = {
  distance: 14,
  duration: 0.5,
  ease: [0.22, 1, 0.36, 1] as const,
};

const shareIconVariants = {
  initialIdle: {
    x: -MOTION.distance,
    opacity: 0,
  },
  initialCopied: {
    x: MOTION.distance,
    opacity: 0,
  },
  animate: {
    x: 0,
    opacity: 1,
  },
  exitIdle: {
    x: -MOTION.distance,
    rotate: -10,
    scale: 1,
    opacity: 0,
  },
  exitCopied: {
    y: MOTION.distance,
    rotate: 180,
    scale: 0.5,
    opacity: 0,
  },
};

export function ShareButton() {
  const { toast } = useToast();
  const [shareLocked, setShareLocked] = React.useState(false);
  const [shareCopied, setShareCopied] = React.useState(false);
  const shareResetTimeoutRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (shareResetTimeoutRef.current !== null) {
        window.clearTimeout(shareResetTimeoutRef.current);
      }
    };
  }, []);

  const handleShare = async () => {
    if (shareLocked) return;

    setShareLocked(true);

    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareCopied(true);
      toast({
        variant: "success",
        title: "Link Copied",
        description: "The link is with you now. Pass it along.",
      });
    } catch {
      toast({
        variant: "destructive",
        title: "Copy Failed",
        description: "Couldn't copy the link. Try again?",
      });
    } finally {
      if (shareResetTimeoutRef.current !== null) {
        window.clearTimeout(shareResetTimeoutRef.current);
      }

      shareResetTimeoutRef.current = window.setTimeout(
        () => {
          setShareLocked(false);
          setShareCopied(false);
        },
        MOTION.duration * 1000 + 600,
      );
    }
  };

  return (
    <button
      onClick={handleShare}
      className="button-style flex h-8 w-8 flex-grow-0 items-center justify-center"
      title="Share this image"
      aria-label="Share this image"
      aria-live="polite"
    >
      <motion.span
        className={cn(
          "inline-flex h-4 w-4 items-center justify-center overflow-hidden",
          shareCopied && "text-[var(--primary-blue)]",
        )}
        animate={{ scale: shareLocked ? 1.12 : 1 }}
        transition={{ duration: 0.15, ease: MOTION.ease }}
      >
        <AnimatePresence mode="sync" initial={false}>
          <motion.span
            key={shareCopied ? "copied" : "idle"}
            variants={shareIconVariants}
            initial={shareCopied ? "initialCopied" : "initialIdle"}
            animate="animate"
            exit={shareCopied ? "exitCopied" : "exitIdle"}
            transition={{ duration: MOTION.duration, ease: MOTION.ease }}
            className="absolute inset-0 inline-flex items-center justify-center"
          >
            {shareCopied ? (
              <Check className="h-4 w-4" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  );
}
