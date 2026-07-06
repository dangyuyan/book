import { ArrowLeft } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { EditBookDialog } from "@/components/EditBookDialog";
import { ImageReader } from "@/components/ImageReader";
import { PdfReader } from "@/components/PdfReader";
import { ReaderMetaPanel } from "@/components/ReaderMetaPanel";
import { TxtReader } from "@/components/TxtReader";
import { getBookDetail, listLibraryData, saveBookProgress, updateBookDetails } from "@/lib/library-service";
import type { BookRecord, StoredFileRecord, TagRecord } from "@/types/library";

type ReaderState = {
  book: BookRecord;
  files: StoredFileRecord[];
  tags: TagRecord[];
};

export default function Reader() {
  const { bookId = "" } = useParams();
  const [state, setState] = useState<ReaderState | null>(null);
  const [loading, setLoading] = useState(true);
  const [allTags, setAllTags] = useState<TagRecord[]>([]);
  const [editingOpen, setEditingOpen] = useState(false);

  const loadDetail = async () => {
    setLoading(true);
    const [detail, library] = await Promise.all([getBookDetail(bookId), listLibraryData()]);
    setState(detail);
    setAllTags(library.tags);
    setLoading(false);
  };

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const [detail, library] = await Promise.all([getBookDetail(bookId), listLibraryData()]);

      if (!mounted) return;

      setState(detail);
      setAllTags(library.tags);
      setLoading(false);
    };

    void load();

    return () => {
      mounted = false;
    };
  }, [bookId]);

  const mainFile = state?.files[0]?.blob;
  const imageBlobs = useMemo(() => state?.files.map((file) => file.blob) ?? [], [state?.files]);

  const handleProgressChange = async (type: "txt-scroll" | "pdf-page" | "image-index", value: number) => {
    if (!state) return;

    const nextBook = {
      ...state.book,
      progress: {
        type,
        value,
        updatedAt: Date.now(),
      },
    };

    setState({ ...state, book: nextBook });
    await saveBookProgress(state.book.id, nextBook.progress);
  };

  const handleEditBook = async (payload: { title: string; author: string; tagNames: string[] }) => {
    if (!state) return;
    await updateBookDetails(state.book.id, payload);
    await loadDetail();
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-[#090b0e] text-sm text-[#aab2bd]">正在打开阅读器...</div>;
  }

  if (!state || !mainFile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090b0e] px-4 text-center text-sm text-[#aab2bd]">
        未找到该条目，可能已被删除。
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090b0e] px-4 py-6 text-[#f3eadc] lg:px-6">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6">
        <div className="flex items-center justify-between rounded-[26px] border border-white/10 bg-[#16181d]/88 px-5 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[#75808f]">阅读器</p>
            <h1 className="mt-2 font-serif text-3xl text-[#f3eadc]">{state.book.title}</h1>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-[#111319] px-4 py-2 text-sm text-[#eadfcf] transition hover:border-[#c9863a]/40"
          >
            <ArrowLeft className="h-4 w-4" />
            返回书库
          </Link>
        </div>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-h-[78vh]">
            {state.book.format === "txt" ? (
              <TxtReader
                blob={mainFile}
                initialProgress={state.book.progress?.type === "txt-scroll" ? state.book.progress.value : 0}
                onProgressChange={(value) => void handleProgressChange("txt-scroll", value)}
              />
            ) : null}

            {state.book.format === "pdf" ? (
              <PdfReader
                blob={mainFile}
                initialPage={state.book.progress?.type === "pdf-page" ? state.book.progress.value : 1}
                onProgressChange={(value) => void handleProgressChange("pdf-page", value)}
              />
            ) : null}

            {state.book.format === "image" ? (
              <ImageReader
                blobs={imageBlobs}
                initialIndex={state.book.progress?.type === "image-index" ? state.book.progress.value : 1}
                onProgressChange={(value) => void handleProgressChange("image-index", value)}
              />
            ) : null}
          </div>

          <ReaderMetaPanel book={state.book} tags={state.tags} onEdit={() => setEditingOpen(true)} />
        </section>
      </div>

      <EditBookDialog
        open={editingOpen}
        book={state.book}
        tags={allTags}
        onClose={() => setEditingOpen(false)}
        onSubmit={handleEditBook}
      />
    </div>
  );
}
