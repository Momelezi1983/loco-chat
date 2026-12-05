"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";

export default function PhotoViewer({
  images,
  alt,
  size = "h-32 w-32",
}: {
  images: string[];
  alt: string;
  size?: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open === null) return;
    const el = scroller.current;
    if (el) el.scrollLeft = open * el.clientWidth;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      const box = scroller.current;
      if (e.key === "Escape") setOpen(null);
      if (box && e.key === "ArrowRight") box.scrollBy({ left: box.clientWidth, behavior: "smooth" });
      if (box && e.key === "ArrowLeft") box.scrollBy({ left: -box.clientWidth, behavior: "smooth" });
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (images.length === 0) return null;

  return (
    <>
      <div className="mt-2 flex gap-2 overflow-x-auto">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => {
              setCurrent(i);
              setOpen(i);
            }}
            className="flex-none"
          >
            <img src={src} alt={alt} loading="lazy" className={`${size} rounded object-cover`} />
          </button>
        ))}
      </div>

      {open !== null && (
        <div className="fixed inset-0 z-50 bg-black" role="dialog" aria-modal="true">
          <div
            ref={scroller}
            onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="flex h-full w-full snap-x snap-mandatory overflow-x-auto"
          >
            {images.map((src) => (
              <div key={src} className="flex h-full w-full flex-none snap-center items-center justify-center">
                <img src={src} alt={alt} className="max-h-full max-w-full object-contain" />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setOpen(null)}
            aria-label="Close"
            className="absolute right-3 top-4 rounded-full bg-black/60 px-3 py-1 text-xl text-white"
          >
            ✕
          </button>
          {images.length > 1 && (
            <p className="absolute bottom-6 left-0 right-0 text-center text-sm text-white">
              {current + 1} / {images.length}
            </p>
          )}
        </div>
      )}
    </>
  );
}
