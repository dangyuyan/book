import { useEffect, useMemo, useState } from "react";
import type { BookRecord, TagRecord } from "@/types/library";

type EditBookDialogProps = {
  open: boolean;
  book: BookRecord | null;
  tags: TagRecord[];
  onClose: () => void;
  onSubmit: (payload: { title: string; author: string; tagNames: string[] }) => Promise<void> | void;
};

export function EditBookDialog({ open, book, tags, onClose, onSubmit }: EditBookDialogProps) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [tagInput, setTagInput] = useState("");

  const currentTagNames = useMemo(() => {
    if (!book) return [];
    const tagMap = new Map(tags.map((tag) => [tag.id, tag.name]));
    return book.tagIds.map((tagId) => tagMap.get(tagId)).filter((name): name is string => Boolean(name));
  }, [book, tags]);

  useEffect(() => {
    if (!book) return;
    setTitle(book.title);
    setAuthor(book.author);
    setTagInput(currentTagNames.join("，"));
  }, [book, currentTagNames]);

  if (!open || !book) return null;

  const handleSubmit = async () => {
    await onSubmit({
      title,
      author,
      tagNames: tagInput.split(/[，,]/),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-[28px] border border-white/10 bg-[#181a1f] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.28em] text-[#75808f]">编辑资料</p>
          <h3 className="font-serif text-2xl text-[#f3eadc]">修改书名、作者与标签</h3>
          <p className="text-sm leading-6 text-[#9aa2ad]">标签使用中文逗号或英文逗号分隔。保存后会覆盖当前标签集合。</p>
        </div>

        <div className="mt-5 space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm text-[#d8ccb8]">书名</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-[#101216] px-4 py-3 text-sm text-[#f3eadc] outline-none"
              placeholder="请输入书名"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-[#d8ccb8]">作者</span>
            <input
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-[#101216] px-4 py-3 text-sm text-[#f3eadc] outline-none"
              placeholder="请输入作者"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-[#d8ccb8]">标签</span>
            <textarea
              value={tagInput}
              onChange={(event) => setTagInput(event.target.value)}
              className="h-28 w-full rounded-3xl border border-white/10 bg-[#101216] px-4 py-3 text-sm text-[#f3eadc] outline-none placeholder:text-[#59606d]"
              placeholder="例如：已购，文学，待整理"
            />
          </label>
        </div>

        <div className="mt-5 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-[#aab2bd] transition hover:text-[#f5eadb]"
          >
            取消
          </button>
          <button onClick={() => void handleSubmit()} className="rounded-2xl bg-[#c9863a] px-4 py-2 text-sm font-medium text-[#111114]">
            保存修改
          </button>
        </div>
      </div>
    </div>
  );
}
