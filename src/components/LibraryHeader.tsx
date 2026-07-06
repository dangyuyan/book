import { FolderOpen, Search, Sparkles } from "lucide-react";

type LibraryHeaderProps = {
  keyword: string;
  importing: boolean;
  onKeywordChange: (value: string) => void;
  onImportBooks: () => void;
  onImportFolder: () => void;
};

export function LibraryHeader({
  keyword,
  importing,
  onKeywordChange,
  onImportBooks,
  onImportFolder,
}: LibraryHeaderProps) {
  return (
    <header className="rounded-[28px] border border-white/10 bg-[#16181d]/90 p-6 shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#c9863a]/30 bg-[#c9863a]/10 px-3 py-1 text-xs uppercase tracking-[0.28em] text-[#d8ccb8]">
            <Sparkles className="h-3.5 w-3.5 text-[#c9863a]" />
            Book Atelier
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-4xl tracking-[0.02em] text-[#f3eadc]">本地书库与阅读器</h1>
            <p className="max-w-2xl text-sm leading-6 text-[#9fa6b2]">
              批量导入 TXT、PDF 与漫画图片，自动提取书名和作者，按标签、作者与格式整理，保留你的阅读进度。
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:w-[520px]">
          <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0f1115] px-4 py-3 text-sm text-[#b7bec8] focus-within:border-[#c9863a]/60">
            <Search className="h-4 w-4 text-[#75808f]" />
            <input
              value={keyword}
              onChange={(event) => onKeywordChange(event.target.value)}
              className="w-full bg-transparent text-sm text-[#f3eadc] outline-none placeholder:text-[#5f6773]"
              placeholder="搜索书名、作者或文件名"
            />
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={onImportBooks}
              className="rounded-2xl bg-[#c9863a] px-5 py-3 text-sm font-medium text-[#111114] transition hover:brightness-110"
            >
              {importing ? "正在导入..." : "批量导入文件"}
            </button>
            <button
              onClick={onImportFolder}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-[#111319] px-5 py-3 text-sm text-[#d8ccb8] transition hover:border-[#c9863a]/40 hover:bg-[#171a20]"
            >
              <FolderOpen className="h-4 w-4" />
              导入漫画文件夹
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
