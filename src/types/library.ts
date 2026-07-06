export type BookFormat = "txt" | "pdf" | "image";

export type ProgressType = "txt-scroll" | "pdf-page" | "image-index";

export type ReadingProgress = {
  type: ProgressType;
  value: number;
  updatedAt: number;
};

export type MetadataConfidence = "high" | "medium" | "low";

export type BookRecord = {
  id: string;
  fileName: string;
  sourceName: string;
  title: string;
  author: string;
  format: BookFormat;
  tagIds: string[];
  coverType: "generated" | "pdf-first-page" | "image-self";
  fileSize: number;
  pageCount: number;
  importedAt: number;
  updatedAt: number;
  progress?: ReadingProgress;
  metadataConfidence: MetadataConfidence;
  metadataReason: string;
};

export type StoredFileRecord = {
  id: string;
  bookId: string;
  name: string;
  mimeType: string;
  sortOrder: number;
  blob: Blob;
};

export type TagRecord = {
  id: string;
  name: string;
  color: string;
  createdAt: number;
};

export type LibraryFilters = {
  keyword: string;
  authors: string[];
  tagIds: string[];
  formats: BookFormat[];
};

export type ImportParseResult = {
  title: string;
  author: string;
  confidence: MetadataConfidence;
  reason: string;
};

export type ImportCandidate = {
  id: string;
  name: string;
  format: BookFormat;
  files: File[];
};
