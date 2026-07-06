import { BookOpen, Clock3, Pencil, Tag as TagIcon, UserRound } from "lucide-react";
import { formatBytes, formatDateTime, getProgressLabel } from "@/lib/format";
import type { BookRecord, TagRecord } from "@/types/library";

type ReaderMetaPanelProps = {
  book: BookRecord;
  tags: TagRecord[];
  onEdit: () => void;
};

export function ReaderMetaPanel({ book, tags, onEdit }: ReaderMetaPanelProps) {
  return (
    <aside className="space-y-5 rounded-[28px] border border-white/10 bg-[#16181d]/88 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-[#75808f]">当前资料</p>
          <h2 className="mt-2 font-serif text-3xl text-[#f3eadc]">{book.title}</h2>
        </div>
        <button
          onClick={onEdit}
          className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-[#111319] px-3 py-2 text-sm text-[#eadfcf] transition hover:border-[#c9863a]/40"
        >
          <Pencil className="h-4 w-4" />
          编辑
        </button>
      </div>

      <div className="space-y-3 text-sm text-[#a2a9b4]">
        <div className="flex items-center gap-2">
          <UserRound className="h-4 w-4 text-[#c9863a]" />
          {book.author}
        </div>
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#c9863a]" />
          {book.fileName}
        </div>
        <div className="flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-[#c9863a]" />
          导入于 {formatDateTime(book.importedAt)}
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-[#101216] p-4">
        <div className="text-xs uppercase tracking-[0.24em] text-[#75808f]">阅读状态</div>
        <div className="mt-2 text-sm text-[#f3eadc]">{getProgressLabel(book.progress)}</div>
        <div className="mt-1 text-xs text-[#717887]">
          {book.pageCount} 项 · {formatBytes(book.fileSize)}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2 text-sm text-[#d8ccb8]">
          <TagIcon className="h-4 w-4 text-[#c9863a]" />
          标签
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.length ? (
            tags.map((tag) => (
              <span
                key={tag.id}
                className="rounded-full px-3 py-1.5 text-xs text-white"
                style={{ backgroundColor: `${tag.color}22`, border: `1px solid ${tag.color}88` }}
              >
                {tag.name}
              </span>
            ))
          ) : (
            <span className="text-xs text-[#69707b]">暂无标签</span>
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-dashed border-white/10 p-4 text-sm leading-6 text-[#8d95a1]">
        元信息置信度：{book.metadataConfidence.toUpperCase()}
        <br />
        {book.metadataReason}
      </div>
    </aside>
  );
}
