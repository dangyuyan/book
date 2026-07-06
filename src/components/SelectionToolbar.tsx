import { CheckCheck, Plus, Trash2, X } from "lucide-react";

type SelectionToolbarProps = {
  count: number;
  onSelectAll: () => void;
  onAddTags: () => void;
  onDelete: () => void;
  onExit: () => void;
};

export function SelectionToolbar({
  count,
  onSelectAll,
  onAddTags,
  onDelete,
  onExit,
}: SelectionToolbarProps) {
  return (
    <div className="sticky top-4 z-20 flex flex-wrap items-center gap-3 rounded-[22px] border border-[#c9863a]/35 bg-[#1a1410]/95 px-4 py-3 shadow-[0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur">
      <div className="mr-2">
        <p className="text-[11px] uppercase tracking-[0.24em] text-[#94785a]">批量模式</p>
        <p className="text-sm text-[#f3eadc]">已选 {count} 项</p>
      </div>

      <button
        onClick={onSelectAll}
        className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-[#241c16] px-4 py-2 text-sm text-[#eadfcd] transition hover:border-[#c9863a]/40"
      >
        <CheckCheck className="h-4 w-4" />
        全选当前结果
      </button>
      <button
        onClick={onAddTags}
        className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-[#241c16] px-4 py-2 text-sm text-[#eadfcd] transition hover:border-[#c9863a]/40"
      >
        <Plus className="h-4 w-4" />
        批量添加标签
      </button>
      <button
        onClick={onDelete}
        className="inline-flex items-center gap-2 rounded-2xl bg-[#9d4339] px-4 py-2 text-sm text-white transition hover:brightness-110"
      >
        <Trash2 className="h-4 w-4" />
        批量删除
      </button>
      <button
        onClick={onExit}
        className="ml-auto inline-flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-2 text-sm text-[#a0a8b4] transition hover:text-[#f2ebde]"
      >
        <X className="h-4 w-4" />
        退出
      </button>
    </div>
  );
}
