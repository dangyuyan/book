import { db } from "@/lib/db";
import { buildImportCandidates, getFilesByBookId, importCandidates } from "@/lib/importer";
import type { BookRecord, LibraryFilters, ReadingProgress, TagRecord } from "@/types/library";

const DEFAULT_TAG_COLORS = ["#C9863A", "#7089A0", "#90616C", "#5C7C5D", "#8E6E3B"];

const createId = () => crypto.randomUUID();

export const normalizeTagNames = (names: string[]) =>
  [...new Set(names.map((item) => item.trim()).filter(Boolean))];

const keywordMatch = (book: BookRecord, keyword: string) => {
  if (!keyword) return true;
  const lower = keyword.toLowerCase();
  return [book.title, book.author, book.fileName].some((value) => value.toLowerCase().includes(lower));
};

export const listLibraryData = async () => {
  const [books, tags] = await Promise.all([
    db.books.orderBy("updatedAt").reverse().toArray(),
    db.tags.orderBy("createdAt").reverse().toArray(),
  ]);

  return { books, tags };
};

export const filterBooks = (books: BookRecord[], filters: LibraryFilters) =>
  books.filter((book) => {
    const authorMatched = !filters.authors.length || filters.authors.includes(book.author);
    const tagMatched = !filters.tagIds.length || filters.tagIds.every((tagId) => book.tagIds.includes(tagId));
    const formatMatched = !filters.formats.length || filters.formats.includes(book.format);

    return authorMatched && tagMatched && formatMatched && keywordMatch(book, filters.keyword);
  });

export const importFilesIntoLibrary = async (files: File[]) => {
  const candidates = buildImportCandidates(files);
  return importCandidates(candidates);
};

export const deleteBooksByIds = async (bookIds: string[]) => {
  await db.transaction("rw", db.books, db.files, async () => {
    await db.books.bulkDelete(bookIds);
    const files = await db.files.where("bookId").anyOf(bookIds).primaryKeys();
    await db.files.bulkDelete(files);
  });
};

export const ensureTags = async (names: string[]) => {
  const normalizedNames = normalizeTagNames(names);
  const existing = await db.tags.toArray();
  const byName = new Map(existing.map((tag) => [tag.name.toLowerCase(), tag]));
  const created: TagRecord[] = [];

  for (const name of normalizedNames) {
    const key = name.toLowerCase();

    if (byName.has(key)) {
      continue;
    }

    const tag: TagRecord = {
      id: createId(),
      name,
      color: DEFAULT_TAG_COLORS[(existing.length + created.length) % DEFAULT_TAG_COLORS.length],
      createdAt: Date.now(),
    };

    created.push(tag);
    byName.set(key, tag);
  }

  if (created.length) {
    await db.tags.bulkAdd(created);
  }

  return [...existing, ...created];
};

export const addTagsToBooks = async (bookIds: string[], tagNames: string[]) => {
  const normalizedNames = normalizeTagNames(tagNames);
  const tags = await ensureTags(normalizedNames);
  const targetIds = tags
    .filter((tag) => normalizedNames.some((name) => name.toLowerCase() === tag.name.toLowerCase()))
    .map((tag) => tag.id);

  await db.transaction("rw", db.books, async () => {
    const books = await db.books.bulkGet(bookIds);

    await Promise.all(
      books
        .filter((book): book is BookRecord => Boolean(book))
        .map((book) =>
          db.books.update(book.id, {
            tagIds: [...new Set([...book.tagIds, ...targetIds])],
            updatedAt: Date.now(),
          }),
        ),
    );
  });
};

export const updateBookMeta = async (bookId: string, payload: Partial<Pick<BookRecord, "title" | "author" | "tagIds">>) =>
  db.books.update(bookId, {
    ...payload,
    updatedAt: Date.now(),
  });

export const updateBookDetails = async (
  bookId: string,
  payload: {
    title: string;
    author: string;
    tagNames: string[];
  },
) => {
  const normalizedNames = normalizeTagNames(payload.tagNames);
  const tags = await ensureTags(normalizedNames);
  const tagIds = tags
    .filter((tag) => normalizedNames.some((name) => name.toLowerCase() === tag.name.toLowerCase()))
    .map((tag) => tag.id);

  return updateBookMeta(bookId, {
    title: payload.title.trim() || "未命名文件",
    author: payload.author.trim() || "未知作者",
    tagIds,
  });
};

export const saveBookProgress = async (bookId: string, progress: ReadingProgress) =>
  db.books.update(bookId, {
    progress,
    updatedAt: Date.now(),
  });

export const getBookDetail = async (bookId: string) => {
  const [book, files, tags] = await Promise.all([db.books.get(bookId), getFilesByBookId(bookId), db.tags.toArray()]);

  if (!book) return null;

  const tagMap = new Map(tags.map((tag) => [tag.id, tag]));

  return {
    book,
    files,
    tags: book.tagIds.map((tagId) => tagMap.get(tagId)).filter((tag): tag is TagRecord => Boolean(tag)),
  };
};
