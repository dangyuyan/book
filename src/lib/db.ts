import Dexie, { type Table } from "dexie";
import type { BookRecord, StoredFileRecord, TagRecord } from "@/types/library";

class LibraryDatabase extends Dexie {
  books!: Table<BookRecord, string>;
  files!: Table<StoredFileRecord, string>;
  tags!: Table<TagRecord, string>;

  constructor() {
    super("book-atelier-db");

    this.version(1).stores({
      books: "id, sourceName, title, author, format, importedAt, updatedAt, *tagIds",
      files: "id, bookId, sortOrder",
      tags: "id, name, createdAt",
    });
  }
}

export const db = new LibraryDatabase();
