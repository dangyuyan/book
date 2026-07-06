import { useEffect, useMemo, useRef } from "react";

type ImageReaderProps = {
  blobs: Blob[];
  initialIndex?: number;
  onProgressChange: (index: number) => void;
};

export function ImageReader({ blobs, initialIndex = 1, onProgressChange }: ImageReaderProps) {
  const urls = useMemo(() => blobs.map((blob) => URL.createObjectURL(blob)), [blobs]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [urls]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const cards = Array.from(container.querySelectorAll("[data-image-page]"));

    if (initialIndex > 1) {
      requestAnimationFrame(() => {
        const target = cards[initialIndex - 1] as HTMLElement | undefined;
        target?.scrollIntoView({ block: "start" });
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];

        if (!visible) return;
        const index = Number((visible.target as HTMLElement).dataset.imagePage);
        onProgressChange(index + 1);
      },
      { root: container, threshold: [0.45, 0.65, 0.85] },
    );

    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, [initialIndex, onProgressChange, urls]);

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#111317]">
      <div className="border-b border-white/10 px-5 py-4 text-sm text-[#aeb4be]">漫画阅读</div>
      <div ref={containerRef} className="flex-1 overflow-auto bg-[#090b0e] px-6 py-6">
        <div className="mx-auto flex max-w-4xl flex-col gap-6">
          {urls.map((url, index) => (
            <figure
              key={url}
              data-image-page={index}
              className="overflow-hidden rounded-[24px] border border-white/10 bg-[#14171c] p-3 shadow-[0_20px_50px_rgba(0,0,0,0.35)]"
            >
              <img src={url} alt={`第 ${index + 1} 张`} className="w-full rounded-[18px] object-cover" />
              <figcaption className="mt-3 text-center text-xs tracking-[0.22em] text-[#76808c]">第 {index + 1} 张</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
