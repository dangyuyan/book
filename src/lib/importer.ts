import { getDocument } from "pdfjs-dist";
import { db } from "@/lib/db";
import { parseMetadataFromFileName, parseMetadataFromPdf, parseMetadataFromText } from "@/lib/metadata";
import type { BookFormat, BookRecord, ImportCandidate, ImportParseResult, StoredFileRecord } from "@/types/library";

type RelativeFile = File & { webkitRelativePath?: string };

const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp", "gif", "avif"];

const getExtension = (fileName: string) => fileName.split(".").pop()?.toLowerCase() ?? "";

const detectFormat = (file: File): BookFormat | null => {
  const extension = getExtension(file.name);

  if (extension === "txt") return "txt";
  if (extension === "pdf") return "pdf";
  if (IMAGE_EXTENSIONS.includes(extension)) return "image";

  return null;
};

const createId = () => crypto.randomUUID();

const toStoredFileRecord = (bookId: string, file: File, sortOrder: number): StoredFileRecord => ({
  id: createId(),
  bookId,
  name: file.name,
  mimeType: file.type || "application/octet-stream",
  sortOrder,
  blob: file,
});

const buildImageGroups = (files: RelativeFile[]) => {
  const grouped = new Map<string, RelativeFile[]>();

  files.forEach((file) => {
    const key = file.webkitRelativePath ? file.webkitRelativePath.split("/").slice(0, -1).join("/") || file.name : file.name;
    const list = grouped.get(key) ?? [];
    list.push(file);
    grouped.set(key, list);
  });

  return [...grouped.entries()].map(([groupName, groupFiles]) => ({
    id: createId(),
    name: groupName.split("/").pop() || groupName,
    format: "image" as const,
    files: groupFiles.sort((left, right) => left.name.localeCompare(right.name, "zh-Hans-CN")),
  }));
};

export const buildImportCandidates = (files: File[]): ImportCandidate[] => {
  const singleCandidates: ImportCandidate[] = [];
  const imageFiles: RelativeFile[] = [];

  files.forEach((file) => {
    const format = detectFormat(file);

    if (!format) return;
    if (format === "image") {
      imageFiles.push(file as RelativeFile);
      return;
    }

    singleCandidates.push({
      id: createId(),
      name: file.name,
      format,
      files: [file],
    });
  });

  return [...singleCandidates, ...buildImageGroups(imageFiles)];
};

const readTxtMetadata = async (file: File): Promise<ImportParseResult> => {
  const content = await file.text();
  return parseMetadataFromText(content.slice(0, 3000), file.name);
};

const readPdfMetadata = async (file: File): Promise<{ meta: ImportParseResult; pageCount: number }> => {
  const data = new Uint8Array(await file.arrayBuffer());
  const task = getDocument({ data });
  const document = await task.promise;
  const pdfMeta = await document.getMetadata().catch(() => ({ info: null }));
  const meta = parseMetadataFromPdf(pdfMeta as { info?: Record<string, unknown> | null }, file.name);

  return {
    meta,
    pageCount: document.numPages,
  };
};

const extractCandidateMetadata = async (
  candidate: ImportCandidate,
): Promise<{ meta: ImportParseResult; pageCount: number }> => {
  if (candidate.format === "pdf") {
    return readPdfMetadata(candidate.files[0]);
  }

  if (candidate.format === "txt") {
    return {
      meta: await readTxtMetadata(candidate.files[0]),
      pageCount: 1,
    };
  }

  return {
    meta: parseMetadataFromFileName(candidate.name),
    pageCount: candidate.files.length,
  };
};

const isDuplicate = async (candidate: ImportCandidate) => {
  const sourceName = candidate.files.map((file) => `${file.name}:${file.size}`).join("|");
  const existing = await db.books.where("sourceName").equals(sourceName).first();
  return Boolean(existing);
};

export const importCandidates = async (candidates: ImportCandidate[]) => {
  const imported: BookRecord[] = [];

  for (const candidate of candidates) {
    if (await isDuplicate(candidate)) {
      continue;
    }

    const { meta, pageCount } = await extractCandidateMetadata(candidate);
    const sourceName = candidate.files.map((file) => `${file.name}:${file.size}`).join("|");
    const bookId = createId();
    const now = Date.now();
    const totalSize = candidate.files.reduce((sum, file) => sum + file.size, 0);
    const files = candidate.files.map((file, index) => toStoredFileRecord(bookId, file, index));

    const book: BookRecord = {
      id: bookId,
      fileName: candidate.files[0].name,
      sourceName,
      title: meta.title,
      author: meta.author,
      format: candidate.format,
      tagIds: [],
      coverType: candidate.format === "pdf" ? "pdf-first-page" : candidate.format === "image" ? "image-self" : "generated",
      fileSize: totalSize,
      pageCount,
      importedAt: now,
      updatedAt: now,
      metadataConfidence: meta.confidence,
      metadataReason: meta.reason,
    };

    await db.transaction("rw", db.books, db.files, async () => {
      await db.books.add(book);
      await db.files.bulkAdd(files);
    });

    imported.push(book);
  }

  return imported;
};

export const getFilesByBookId = async (bookId: string) => db.files.where("bookId").equals(bookId).sortBy("sortOrder");
