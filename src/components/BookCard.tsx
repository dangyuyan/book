import { Check, FileText, ImageIcon, Layers3, Pencil, UserRound } from "lucide-react";
import { useMemo } from "react";
import { useLongPress } from "@/hooks/useLongPress";
import { formatBytes, formatDateTime, getFormatLabel, getProgressLabel } from "@/lib/format";
import type { BookRecord, TagRecord } from "@/types/library";

type BookCardProps = {
  book: BookRecord;
  tags: TagRecord[];
  selected: boolean;
  selectionMode: boolean;
  onOpen: () => void;
  onSelect: () => void;
  onLongPress: () => void;
  onEdit: () => void;
};

const formatBadgeStyle = {
  txt: "bg-[#4d5a7a]/25 text-[#bed0ff]",
  pdf: "bg-[#8a4c4c]/25 text-[#ffc9c5]",
  image: "bg-[#5b6d43]/25 text-[#d6f0bb]",
};

export function BookCard({
  book,
  tags,
  selected,
  selectionMode,
  onOpen,
  onSelect,
  onLongPress,
  onEdit,
}: BookCardProps) {
  const handlers = useLongPress({
    onLongPress,
    onClick: selectionMode ? onSelect : onOpen,
  });

  const tagList = useMemo(() => tags.filter((tag) => book.tagIds.includes(tag.id)), [book.tagIds, tags]);

  return (
    <article
      {...handlers}
      className={`group relative overflow-hidden rounded-[28px] border p-4 transition ${
        selected
          ? "border-[#c9863a]/70 bg-[#1f1914] shadow-[0_24px_60px_rgba(201,134,58,0.12)]"
          : "border-white/10 bg-[#16181d]/88 hover:-translate-y-1 hover:border-[#c9863a]/25 hover:bg-[#191c22]"
      }`}
    >
      <button
        onClick={(event) => {
          event.stopPropagation();
          onSelect();
        }}
        className={`absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full border transition ${
          selected
            ? "border-[#c9863a] bg-[#c9863a] text-[#111114]"
            : "border-white/15 bg-[#111319]/80 text-transparent hover:border-[#c9863a]/45"
        }`}
        aria-label="选择书籍"
      >
        <Check className="h-4 w-4" />
      </button>

      {!selectionMode ? (
        <button
          onClick={(event) => {
            event.stopPropagation();
            onEdit();
          }}
          className="absolute right-14 top-4 flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#111319]/80 text-[#d9cfbf] transition hover:border-[#c9863a]/45 hover:text-[#f4ecde]"
          aria-label="编辑书籍"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      ) : null}

      <div className="flex gap-4">
        <div className="flex h-36 w-24 shrink-0 flex-col justify-between rounded-[22px] border border-white/10 bg-[radial-gradient(circle_at_top,_rgba(201,134,58,0.25),_transparent_55%),linear-gradient(160deg,#2c221b_0%,#15171c_72%)] p-4 shadow-inner shadow-black/30">
          <div className="flex items-center justify-between text-[#f1e6d2]">
            <span className={`rounded-full px-2 py-1 text-[10px] font-medium ${formatBadgeStyle[book.format]}`}>
              {getFormatLabel(book.format)}
            </span>
            {book.format === "image" ? <ImageIcon className="h-4 w-4 text-[#d8ccb8]" /> : <FileText className="h-4 w-4 text-[#d8ccb8]" />}
          </div>
          <div className="space-y-2">
            <div className="line-clamp-3 font-serif text-lg leading-5 text-[#f7efdf]">{book.title}</div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-[#99846c]">{book.author}</div>
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#75808f]">
            <span className="rounded-full border border-white/10 px-2 py-1">{book.metadataConfidence.toUpperCase()}</span>
            <span>{formatDateTime(book.importedAt)}</span>
            <span>{formatBytes(book.fileSize)}</span>
            <span>{book.pageCount} 项</span>
          </div>

          <h3 className="mt-4 line-clamp-2 font-serif text-2xl leading-8 text-[#f4ecde]">{book.title}</h3>

          <div className="mt-2 flex items-center gap-2 text-sm text-[#aab1bc]">
            <UserRound className="h-4 w-4 text-[#c9863a]" />
            {book.author}
          </div>

          <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#8a919d]">{book.metadataReason}</p>

          <div className="mt-auto pt-4">
            <div className="flex flex-wrap gap-2">
              {tagList.length ? (
                tagList.map((tag) => (
                  <span
                    key={tag.id}
                    className="rounded-full px-2.5 py-1 text-[11px] text-white"
                    style={{ backgroundColor: `${tag.color}22`, border: `1px solid ${tag.color}88` }}
                  >
                    {tag.name}
                  </span>
                ))
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-white/10 px-2.5 py-1 text-[11px] text-[#69707b]">
                  <Layers3 className="h-3.5 w-3.5" />
                  暂无标签
                </span>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-[#7c8490]">
              <span>{getProgressLabel(book.progress)}</span>
              <span>{selectionMode ? "点击切换选择" : "点击打开，长按进入批量模式"}</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
