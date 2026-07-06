import { useEffect, useMemo, useRef, useState } from "react";

type TxtReaderProps = {
  blob: Blob;
  initialProgress?: number;
  onProgressChange: (value: number) => void;
};

export function TxtReader({ blob, initialProgress = 0, onProgressChange }: TxtReaderProps) {
  const [content, setContent] = useState("");
  const [fontSize, setFontSize] = useState(18);
  const [lineHeight, setLineHeight] = useState(1.9);
  const [theme, setTheme] = useState<"sepia" | "night">("sepia");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void blob.text().then(setContent);
  }, [blob]);

  useEffect(() => {
    const container = scrollRef.current;

    if (!container) return;

    const onScroll = () => {
      const max = container.scrollHeight - container.clientHeight;
      const progress = max <= 0 ? 0 : (container.scrollTop / max) * 100;
      onProgressChange(progress);
    };

    container.addEventListener("scroll", onScroll);

    if (initialProgress > 0) {
      requestAnimationFrame(() => {
        const max = container.scrollHeight - container.clientHeight;
        container.scrollTop = (initialProgress / 100) * max;
      });
    }

    return () => container.removeEventListener("scroll", onScroll);
  }, [content, initialProgress, onProgressChange]);

  const paragraphs = useMemo(() => content.split(/\r?\n\r?\n/).filter(Boolean), [content]);

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#121419]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
        <div className="text-sm text-[#aeb4be]">TXT 阅读</div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <button onClick={() => setFontSize((value) => Math.max(14, value - 1))} className="rounded-xl border border-white/10 px-3 py-2 text-[#d4d9e1]">
            A-
          </button>
          <button onClick={() => setFontSize((value) => Math.min(24, value + 1))} className="rounded-xl border border-white/10 px-3 py-2 text-[#d4d9e1]">
            A+
          </button>
          <button
            onClick={() => setLineHeight((value) => Number(Math.max(1.5, value - 0.1).toFixed(1)))}
            className="rounded-xl border border-white/10 px-3 py-2 text-[#d4d9e1]"
          >
            行距-
          </button>
          <button
            onClick={() => setLineHeight((value) => Number(Math.min(2.4, value + 0.1).toFixed(1)))}
            className="rounded-xl border border-white/10 px-3 py-2 text-[#d4d9e1]"
          >
            行距+
          </button>
          <button
            onClick={() => setTheme((value) => (value === "sepia" ? "night" : "sepia"))}
            className="rounded-xl border border-white/10 px-3 py-2 text-[#d4d9e1]"
          >
            {theme === "sepia" ? "切到夜间" : "切到纸张"}
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className={`flex-1 overflow-auto px-8 py-10 ${
          theme === "sepia" ? "bg-[#e9dec9] text-[#2a2018]" : "bg-[#0d0f13] text-[#d9e0ea]"
        }`}
      >
        <div className="mx-auto max-w-3xl space-y-5 font-serif" style={{ fontSize, lineHeight }}>
          {paragraphs.length ? (
            paragraphs.map((paragraph, index) => (
              <p key={`${index}-${paragraph.slice(0, 12)}`} className="whitespace-pre-wrap">
                {paragraph}
              </p>
            ))
          ) : (
            <p className="text-base">TXT 内容为空或暂未加载完成。</p>
          )}
        </div>
      </div>
    </section>
  );
}
