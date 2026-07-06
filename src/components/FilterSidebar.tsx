import { BookOpenText, Layers3, Tag as TagIcon, UserRound, X } from "lucide-react";
import { getFormatLabel } from "@/lib/format";
import type { BookFormat, LibraryFilters, TagRecord } from "@/types/library";

type FilterSidebarProps = {
  filters: LibraryFilters;
  authors: string[];
  tags: TagRecord[];
  onToggleAuthor: (author: string) => void;
  onToggleTag: (tagId: string) => void;
  onToggleFormat: (format: BookFormat) => void;
  onClear: () => void;
};

const FORMATS: BookFormat[] = ["txt", "pdf", "image"];

const chipStyle = "rounded-full border px-3 py-2 text-xs transition";

export function FilterSidebar({
  filters,
  authors,
  tags,
  onToggleAuthor,
  onToggleTag,
  onToggleFormat,
  onClear,
}: FilterSidebarProps) {
  return (
    <aside className="space-y-6 rounded-[28px] border border-white/10 bg-[#16181d]/88 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.25)] backdrop-blur">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-[#75808f]">筛选台</p>
          <h2 className="mt-2 font-serif text-2xl text-[#f4ecde]">按作者与标签整理</h2>
        </div>
        <button
          onClick={onClear}
          className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-xs text-[#9fa6b2] transition hover:border-[#c9863a]/40 hover:text-[#f3eadc]"
        >
          <X className="h-3.5 w-3.5" />
          清空
        </button>
      </div>

      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-[#d8ccb8]">
          <UserRound className="h-4 w-4 text-[#c9863a]" />
          作者
        </div>
        <div className="flex flex-wrap gap-2">
          {authors.length ? (
            authors.map((author) => {
              const active = filters.authors.includes(author);
              return (
                <button
                  key={author}
                  onClick={() => onToggleAuthor(author)}
                  className={`${chipStyle} ${
                    active
                      ? "border-[#c9863a]/70 bg-[#c9863a]/15 text-[#f5ead9]"
                      : "border-white/10 bg-[#101217] text-[#8d95a3] hover:border-[#c9863a]/35 hover:text-[#eadfcf]"
                  }`}
                >
                  {author}
                </button>
              );
            })
          ) : (
            <p className="text-xs text-[#626a77]">导入后会自动汇总作者</p>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-[#d8ccb8]">
          <TagIcon className="h-4 w-4 text-[#c9863a]" />
          标签
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.length ? (
            tags.map((tag) => {
              const active = filters.tagIds.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  onClick={() => onToggleTag(tag.id)}
                  className={`${chipStyle} ${active ? "text-white" : "text-[#c7cdd6]"}`}
                  style={{
                    borderColor: `${tag.color}${active ? "" : "55"}`,
                    backgroundColor: active ? tag.color : `${tag.color}1A`,
                  }}
                >
                  {tag.name}
                </button>
              );
            })
          ) : (
            <p className="text-xs text-[#626a77]">先导入书籍，再为它们添加标签</p>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-[#d8ccb8]">
          <Layers3 className="h-4 w-4 text-[#c9863a]" />
          格式
        </div>
        <div className="grid grid-cols-3 gap-2">
          {FORMATS.map((format) => {
            const active = filters.formats.includes(format);
            return (
              <button
                key={format}
                onClick={() => onToggleFormat(format)}
                className={`rounded-2xl border px-3 py-3 text-xs transition ${
                  active
                    ? "border-[#c9863a]/70 bg-[#c9863a]/10 text-[#f4ecde]"
                    : "border-white/10 bg-[#101217] text-[#9ba3af] hover:border-[#c9863a]/35"
                }`}
              >
                {getFormatLabel(format)}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-[#101216] p-4 text-sm leading-6 text-[#9098a4]">
        <div className="mb-2 flex items-center gap-2 text-[#e6dccb]">
          <BookOpenText className="h-4 w-4 text-[#c9863a]" />
          元信息提取规则
        </div>
        优先读取 PDF 元数据，其次解析文件名，TXT 会尝试识别首段中的标题和作者。低置信度条目可以在阅读页继续修改。
      </section>
    </aside>
  );
}
