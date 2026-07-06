import { create } from "zustand";
import {
  addTagsToBooks,
  deleteBooksByIds,
  filterBooks,
  importFilesIntoLibrary,
  listLibraryData,
  updateBookMeta,
} from "@/lib/library-service";
import type { BookFormat, BookRecord, LibraryFilters, TagRecord } from "@/types/library";

type LibraryState = {
  books: BookRecord[];
  tags: TagRecord[];
  filters: LibraryFilters;
  selectedIds: string[];
  isSelectionMode: boolean;
  isLoading: boolean;
  isImporting: boolean;
  lastImportCount: number;
  errorMessage: string;
  loadLibrary: () => Promise<void>;
  importFiles: (files: File[]) => Promise<void>;
  setKeyword: (keyword: string) => void;
  toggleAuthorFilter: (author: string) => void;
  toggleTagFilter: (tagId: string) => void;
  toggleFormatFilter: (format: BookFormat) => void;
  clearFilters: () => void;
  enterSelectionMode: () => void;
  exitSelectionMode: () => void;
  toggleSelection: (bookId: string) => void;
  selectAllVisible: () => void;
  deleteSelected: () => Promise<void>;
  addTagsToSelected: (tagNames: string[]) => Promise<void>;
  updateBook: (bookId: string, payload: Partial<Pick<BookRecord, "title" | "author" | "tagIds">>) => Promise<void>;
};

const defaultFilters: LibraryFilters = {
  keyword: "",
  authors: [],
  tagIds: [],
  formats: [],
};

export const useLibraryStore = create<LibraryState>((set, get) => ({
  books: [],
  tags: [],
  filters: defaultFilters,
  selectedIds: [],
  isSelectionMode: false,
  isLoading: true,
  isImporting: false,
  lastImportCount: 0,
  errorMessage: "",

  loadLibrary: async () => {
    set({ isLoading: true, errorMessage: "" });

    try {
      const { books, tags } = await listLibraryData();
      set({ books, tags, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        errorMessage: error instanceof Error ? error.message : "书库加载失败",
      });
    }
  },

  importFiles: async (files) => {
    set({ isImporting: true, errorMessage: "", lastImportCount: 0 });

    try {
      const imported = await importFilesIntoLibrary(files);
      await get().loadLibrary();
      set({ isImporting: false, lastImportCount: imported.length });
    } catch (error) {
      set({
        isImporting: false,
        errorMessage: error instanceof Error ? error.message : "导入失败",
      });
    }
  },

  setKeyword: (keyword) => set((state) => ({ filters: { ...state.filters, keyword } })),

  toggleAuthorFilter: (author) =>
    set((state) => ({
      filters: {
        ...state.filters,
        authors: state.filters.authors.includes(author)
          ? state.filters.authors.filter((item) => item !== author)
          : [...state.filters.authors, author],
      },
    })),

  toggleTagFilter: (tagId) =>
    set((state) => ({
      filters: {
        ...state.filters,
        tagIds: state.filters.tagIds.includes(tagId)
          ? state.filters.tagIds.filter((item) => item !== tagId)
          : [...state.filters.tagIds, tagId],
      },
    })),

  toggleFormatFilter: (format) =>
    set((state) => ({
      filters: {
        ...state.filters,
        formats: state.filters.formats.includes(format)
          ? state.filters.formats.filter((item) => item !== format)
          : [...state.filters.formats, format],
      },
    })),

  clearFilters: () => set({ filters: defaultFilters }),

  enterSelectionMode: () => set({ isSelectionMode: true }),

  exitSelectionMode: () => set({ isSelectionMode: false, selectedIds: [] }),

  toggleSelection: (bookId) =>
    set((state) => {
      const next = state.selectedIds.includes(bookId)
        ? state.selectedIds.filter((item) => item !== bookId)
        : [...state.selectedIds, bookId];

      return {
        selectedIds: next,
        isSelectionMode: next.length > 0 || state.isSelectionMode,
      };
    }),

  selectAllVisible: () => {
    const visibleIds = filterBooks(get().books, get().filters).map((book) => book.id);
    set({ selectedIds: visibleIds, isSelectionMode: true });
  },

  deleteSelected: async () => {
    const { selectedIds } = get();
    if (!selectedIds.length) return;

    await deleteBooksByIds(selectedIds);
    await get().loadLibrary();
    set({ selectedIds: [], isSelectionMode: false });
  },

  addTagsToSelected: async (tagNames) => {
    const { selectedIds } = get();
    if (!selectedIds.length || !tagNames.length) return;

    await addTagsToBooks(selectedIds, tagNames);
    await get().loadLibrary();
  },

  updateBook: async (bookId, payload) => {
    await updateBookMeta(bookId, payload);
    await get().loadLibrary();
  },
}));

export const selectVisibleBooks = (state: LibraryState) => filterBooks(state.books, state.filters);
