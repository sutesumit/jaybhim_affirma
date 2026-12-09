import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { GalleryImage } from "../../imageList";

interface ImageMetadataProps {
  image: GalleryImage;
}

export function ImageMetadata({ image }: ImageMetadataProps) {
  const metadataFields: [keyof GalleryImage, string][] = [
    ["year", "Year"],
    ["caption", "Caption"],
    ["organization", "Organization"],
    ["camera", "Camera"],
    ["lens", "Lens"],
    ["exposure", "Exposure"],
    ["iso", "ISO"],
    ["focalLength", "Focal Length"],
  ];

  const hasCaption = Boolean(
    image.caption && String(image.caption).trim() !== "",
  );
  const visibleMetadata = metadataFields.filter(
    ([key]) =>
      key !== "caption" && image[key] && String(image[key]).trim() !== "",
  );

  return (
    <motion.div
      key={`${image.filename}-details`}
      initial={{ opacity: 0.65, y: 10, filter: "blur(2px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="rounded-sm glass-hover px-3 py-3"
    >
      {hasCaption && (
        <div className="pb-3 text-left">
          <p className="text-sm font-light leading-relaxed text-foreground/90 md:text-base">
            {String(image.caption)}
          </p>
        </div>
      )}

      {visibleMetadata.length > 0 && (
        <div
          className={cn(
            "flex flex-wrap items-center gap-x-1 gap-y-1",
            hasCaption ? "border-t border-white/15 pt-1" : "",
          )}
        >
          {visibleMetadata.map(([key, label], index) => (
            <React.Fragment key={key}>
              <div className="flex items-baseline gap-1">
                <span className="text-xs text-primary-blue opacity-55">
                  {label}
                </span>
                <span className="font-rajdhani text-sm tracking-[0.08em] text-primary-blue">
                  {String(image[key])}
                </span>
              </div>
              {index < visibleMetadata.length - 1 && (
                <span className="text-primary-blue/30">|</span>
              )}
            </React.Fragment>
          ))}
        </div>
      )}
    </motion.div>
  );
}
