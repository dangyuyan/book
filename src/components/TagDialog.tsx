import { useState } from "react";
import type { TagRecord } from "@/types/library";

type TagDialogProps = {
  open: boolean;
  tags: TagRecord[];
  onClose: () => void;
  onSubmit: (names: string[]) => Promise<void> | void;
};

export function TagDialog({ open, tags, onClose, onSubmit }: TagDialogProps) {
  const [draft, setDraft] = useState("");

  if (!open) return null;

  const submit = async () => {
    const names = draft
      .split(/[，,]/)
      .map((item) => item.trim())
      .filter(Boolean);

    if (!names.length) return;

    await onSubmit(names);
    setDraft("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-[28px] border border-white/10 bg-[#181a1f] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.28em] text-[#75808f]">标签编辑</p>
          <h3 className="font-serif text-2xl text-[#f3eadc]">为选中内容批量添加标签</h3>
          <p className="text-sm leading-6 text-[#9aa2ad]">支持输入多个标签，使用中文逗号或英文逗号分隔。已存在标签会自动复用。</p>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button
              key={tag.id}
              onClick={() => setDraft((current) => (current ? `${current}，${tag.name}` : tag.name))}
              className="rounded-full border px-3 py-1.5 text-xs text-white"
              style={{ borderColor: `${tag.color}99`, backgroundColor: `${tag.color}22` }}
            >
              {tag.name}
            </button>
          ))}
        </div>

        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="mt-5 h-28 w-full rounded-3xl border border-white/10 bg-[#101216] px-4 py-3 text-sm text-[#f3eadc] outline-none placeholder:text-[#59606d]"
          placeholder="例如：已购，文学，待整理"
        />

        <div className="mt-5 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-[#aab2bd] transition hover:text-[#f5eadb]"
          >
            取消
          </button>
          <button onClick={submit} className="rounded-2xl bg-[#c9863a] px-4 py-2 text-sm font-medium text-[#111114]">
            添加标签
          </button>
        </div>
      </div>
    </div>
  );
}
