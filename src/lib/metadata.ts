import type { ImportParseResult } from "@/types/library";

const AUTHOR_LABELS = ["作者", "作 者", "Author", "author", "By", "by"];
const FILE_PATTERNS: RegExp[] = [
  /^(?<author>.+?)\s*[-_]\s*(?<title>.+)$/,
  /^(?<title>.+?)\s*[-_]\s*(?<author>.+)$/,
  /^\[(?<author>.+?)\]\s*(?<title>.+)$/,
  /^(?<title>.+?)\((?<author>.+?)\)$/,
];

const cleanFragment = (value: string) =>
  value
    .replace(/\.[^.]+$/, "")
    .replace(/[_]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/[【】\[\]（）()]/g, (match) => (match === "[" || match === "【" || match === "(" || match === "（" ? "" : ""))
    .trim();

const normalizeAuthor = (value?: string) => {
  if (!value) return "未知作者";
  const cleaned = cleanFragment(value).replace(/^(作者|Author|By)[:：]?\s*/i, "").trim();
  return cleaned || "未知作者";
};

const normalizeTitle = (value?: string, fallback = "未命名文件") => {
  if (!value) return fallback;
  const cleaned = cleanFragment(value);
  return cleaned || fallback;
};

export const parseMetadataFromFileName = (fileName: string): ImportParseResult => {
  const baseName = normalizeTitle(fileName, "未命名文件");

  for (const pattern of FILE_PATTERNS) {
    const matched = baseName.match(pattern);

    if (!matched?.groups) continue;

    const title = normalizeTitle(matched.groups.title, baseName);
    const author = normalizeAuthor(matched.groups.author);

    if (title && author !== "未知作者") {
      return {
        title,
        author,
        confidence: "medium",
        reason: "从文件名规则中提取到书名和作者",
      };
    }
  }

  return {
    title: baseName,
    author: "未知作者",
    confidence: "low",
    reason: "未匹配到明确的文件名模式，使用文件名作为标题",
  };
};

export const parseMetadataFromText = (content: string, fallbackFileName: string): ImportParseResult => {
  const fallback = parseMetadataFromFileName(fallbackFileName);
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 20);

  const authorLine = lines.find((line) => AUTHOR_LABELS.some((label) => line.startsWith(label)));
  const candidateTitle = lines.find((line) => line.length >= 2 && line.length <= 42 && !AUTHOR_LABELS.some((label) => line.startsWith(label)));

  if (candidateTitle || authorLine) {
    return {
      title: normalizeTitle(candidateTitle, fallback.title),
      author: normalizeAuthor(authorLine?.split(/[:：]/).slice(1).join(":") || fallback.author),
      confidence: authorLine ? "high" : "medium",
      reason: authorLine ? "从 TXT 内容首段中识别到标题和作者" : "从 TXT 内容首段中识别到标题",
    };
  }

  return fallback;
};

export const parseMetadataFromPdf = (
  meta: { info?: Record<string, unknown> | null },
  fallbackFileName: string,
): ImportParseResult => {
  const fallback = parseMetadataFromFileName(fallbackFileName);
  const title = typeof meta.info?.Title === "string" ? meta.info.Title : undefined;
  const author = typeof meta.info?.Author === "string" ? meta.info.Author : undefined;

  if (title || author) {
    return {
      title: normalizeTitle(title, fallback.title),
      author: normalizeAuthor(author || fallback.author),
      confidence: "high",
      reason: "从 PDF 元数据中提取到标题和作者",
    };
  }

  return fallback;
};

export const getReadableAuthorKey = (author: string) => normalizeAuthor(author);
