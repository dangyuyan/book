import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookCard } from "@/components/BookCard";
import { EditBookDialog } from "@/components/EditBookDialog";
import { FilterSidebar } from "@/components/FilterSidebar";
import { LibraryHeader } from "@/components/LibraryHeader";
import { SelectionToolbar } from "@/components/SelectionToolbar";
import { TagDialog } from "@/components/TagDialog";
import { formatBytes } from "@/lib/format";
import { updateBookDetails } from "@/lib/library-service";
import { selectVisibleBooks, useLibraryStore } from "@/store/library-store";
import type { BookRecord } from "@/types/library";

export default function Home() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const [tagDialogOpen, setTagDialogOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BookRecord | null>(null);
  const {
    books,
    tags,
    filters,
    isLoading,
    isImporting,
    isSelectionMode,
    selectedIds,
    lastImportCount,
    errorMessage,
    loadLibrary,
    importFiles,
    setKeyword,
    toggleAuthorFilter,
    toggleTagFilter,
    toggleFormatFilter,
    clearFilters,
    enterSelectionMode,
    exitSelectionMode,
    toggleSelection,
    selectAllVisible,
    deleteSelected,
    addTagsToSelected,
  } = useLibraryStore();

  const visibleBooks = useMemo(() => selectVisibleBooks(useLibraryStore.getState()), [books, filters]);
  const authors = useMemo(
    () => [...new Set(books.map((book) => book.author))].filter(Boolean).sort((left, right) => left.localeCompare(right, "zh-Hans-CN")),
    [books],
  );
  const totalSize = useMemo(() => visibleBooks.reduce((sum, book) => sum + book.fileSize, 0), [visibleBooks]);

  useEffect(() => {
    if (folderInputRef.current) {
      folderInputRef.current.setAttribute("webkitdirectory", "");
      folderInputRef.current.setAttribute("directory", "");
    }

    void loadLibrary();
  }, [loadLibrary]);

  const triggerImport = (input: HTMLInputElement | null) => input?.click();

  const onImportChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    if (!files.length) return;
    await importFiles(files);
    event.target.value = "";
  };

  const requestDelete = async () => {
    if (!selectedIds.length) return;
    const confirmed = window.confirm(`确认删除 ${selectedIds.length} 个条目吗？相关导入文件也会一并删除。`);
    if (!confirmed) return;
    await deleteSelected();
  };

  const handleEditBook = async (payload: { title: string; author: string; tagNames: string[] }) => {
    if (!editingBook) return;
    await updateBookDetails(editingBook.id, payload);
    await loadLibrary();
  };

  return (
    <div className="min-h-screen bg-[#090b0e] text-[#f3eadc]">
      <input ref={fileInputRef} type="file" multiple accept=".txt,.pdf,.png,.jpg,.jpeg,.webp,.gif,.avif" className="hidden" onChange={onImportChange} />
      <input ref={folderInputRef} type="file" multiple className="hidden" onChange={onImportChange} />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(201,134,58,0.16),_transparent_28%),radial-gradient(circle_at_right,_rgba(117,128,143,0.18),_transparent_24%)]" />

      <main className="relative mx-auto flex max-w-[1600px] flex-col gap-6 px-4 py-6 lg:px-6">
        <LibraryHeader
          keyword={filters.keyword}
          importing={isImporting}
          onKeywordChange={setKeyword}
          onImportBooks={() => triggerImport(fileInputRef.current)}
          onImportFolder={() => triggerImport(folderInputRef.current)}
        />

        {isSelectionMode ? (
          <SelectionToolbar
            count={selectedIds.length}
            onSelectAll={selectAllVisible}
            onAddTags={() => setTagDialogOpen(true)}
            onDelete={() => void requestDelete()}
            onExit={exitSelectionMode}
          />
        ) : null}

        <section className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
          <FilterSidebar
            filters={filters}
            authors={authors}
            tags={tags}
            onToggleAuthor={toggleAuthorFilter}
            onToggleTag={toggleTagFilter}
            onToggleFormat={toggleFormatFilter}
            onClear={clearFilters}
          />

          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-[24px] border border-white/10 bg-[#16181d]/88 p-5">
                <div className="text-xs uppercase tracking-[0.22em] text-[#75808f]">可见条目</div>
                <div className="mt-3 font-serif text-4xl text-[#f4ecde]">{visibleBooks.length}</div>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-[#16181d]/88 p-5">
                <div className="text-xs uppercase tracking-[0.22em] text-[#75808f]">书库作者</div>
                <div className="mt-3 font-serif text-4xl text-[#f4ecde]">{authors.length}</div>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-[#16181d]/88 p-5">
                <div className="text-xs uppercase tracking-[0.22em] text-[#75808f]">可见体积</div>
                <div className="mt-3 font-serif text-4xl text-[#f4ecde]">{formatBytes(totalSize)}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-white/10 bg-[#16181d]/88 px-5 py-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-[#75808f]">书架结果</p>
                <p className="mt-1 text-sm text-[#a2a9b4]">
                  {lastImportCount > 0 ? `本次新导入 ${lastImportCount} 项。` : "支持长按卡片进入批量模式。"}
                </p>
              </div>
              {!isSelectionMode ? (
                <button
                  onClick={enterSelectionMode}
                  className="rounded-2xl border border-white/10 bg-[#111319] px-4 py-2 text-sm text-[#e4d8c8] transition hover:border-[#c9863a]/40"
                >
                  进入选择模式
                </button>
              ) : null}
            </div>

            {errorMessage ? (
              <div className="rounded-[24px] border border-[#9d4339]/40 bg-[#301714] px-5 py-4 text-sm text-[#f0c0b7]">{errorMessage}</div>
            ) : null}

            {isLoading ? (
              <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="h-64 animate-pulse rounded-[28px] border border-white/10 bg-[#16181d]" />
                ))}
              </div>
            ) : visibleBooks.length ? (
              <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {visibleBooks.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    tags={tags}
                    selected={selectedIds.includes(book.id)}
                    selectionMode={isSelectionMode}
                    onOpen={() => navigate(`/reader/${book.id}`)}
                    onSelect={() => {
                      if (!isSelectionMode) {
                        enterSelectionMode();
                      }
                      toggleSelection(book.id);
                    }}
                    onLongPress={() => {
                      enterSelectionMode();
                      toggleSelection(book.id);
                    }}
                    onEdit={() => setEditingBook(book)}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-[32px] border border-dashed border-white/10 bg-[#121419]/85 px-10 py-20 text-center">
                <p className="text-xs uppercase tracking-[0.32em] text-[#75808f]">Empty Shelf</p>
                <h2 className="mt-3 font-serif text-4xl text-[#f3eadc]">先导入你的第一批文件</h2>
                <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#8f97a3]">
                  支持选择多个 TXT、PDF 和漫画图片，也支持直接导入整个漫画文件夹。系统会尝试自动提取书名和作者。
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button onClick={() => triggerImport(fileInputRef.current)} className="rounded-2xl bg-[#c9863a] px-5 py-3 text-sm font-medium text-[#111114]">
                    导入文件
                  </button>
                  <button
                    onClick={() => triggerImport(folderInputRef.current)}
                    className="rounded-2xl border border-white/10 px-5 py-3 text-sm text-[#eadfcf]"
                  >
                    导入漫画文件夹
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <TagDialog open={tagDialogOpen} tags={tags} onClose={() => setTagDialogOpen(false)} onSubmit={(names) => addTagsToSelected(names)} />
      <EditBookDialog open={Boolean(editingBook)} book={editingBook} tags={tags} onClose={() => setEditingBook(null)} onSubmit={handleEditBook} />
    </div>
  );
}
