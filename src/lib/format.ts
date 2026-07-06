import type { BookFormat } from "@/types/library";

export const formatBytes = (value: number) => {
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
};

export const formatDateTime = (value: number) =>
  new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);

export const getFormatLabel = (format: BookFormat) =>
  ({
    txt: "TXT",
    pdf: "PDF",
    image: "漫画",
  })[format];

export const getProgressLabel = (progress?: { type: string; value: number }) => {
  if (!progress) return "未开始";
  if (progress.type === "pdf-page") return `第 ${progress.value} 页`;
  if (progress.type === "image-index") return `看到第 ${progress.value} 张`;
  return `已读 ${Math.round(progress.value)}%`;
};
