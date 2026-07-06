import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { GlobalWorkerOptions, getDocument, type PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";

GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

type PdfReaderProps = {
  blob: Blob;
  initialPage?: number;
  onProgressChange: (page: number) => void;
};

export function PdfReader({ blob, initialPage = 1, onProgressChange }: PdfReaderProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [documentProxy, setDocumentProxy] = useState<PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(initialPage);
  const [scale, setScale] = useState(1.15);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      const data = new Uint8Array(await blob.arrayBuffer());
      const task = getDocument({ data });
      const pdf = await task.promise;

      if (!mounted) return;

      setDocumentProxy(pdf);
      setPage(Math.min(initialPage, pdf.numPages));
      setLoading(false);
    };

    void load();

    return () => {
      mounted = false;
    };
  }, [blob, initialPage]);

  useEffect(() => {
    if (!documentProxy || !canvasRef.current) return;

    const render = async () => {
      const currentPage = await documentProxy.getPage(page);
      const viewport = currentPage.getViewport({ scale });
      const canvas = canvasRef.current;

      if (!canvas) return;

      const context = canvas.getContext("2d");
      if (!context) return;

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await currentPage.render({
        canvasContext: context,
        viewport,
      }).promise;

      onProgressChange(page);
    };

    void render();
  }, [documentProxy, onProgressChange, page, scale]);

  const totalPages = documentProxy?.numPages ?? 1;

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#121419]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div className="text-sm text-[#aeb4be]">PDF 阅读</div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setScale((current) => Math.max(0.8, Number((current - 0.1).toFixed(1))))}
            className="rounded-xl border border-white/10 px-3 py-2 text-sm text-[#d4d9e1]"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-16 text-center text-sm text-[#f3eadc]">{Math.round(scale * 100)}%</span>
          <button
            onClick={() => setScale((current) => Math.min(2.1, Number((current + 0.1).toFixed(1))))}
            className="rounded-xl border border-white/10 px-3 py-2 text-sm text-[#d4d9e1]"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-sm text-[#9fa6b2]">
        <button
          onClick={() => setPage((current) => Math.max(1, current - 1))}
          disabled={page <= 1}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" />
          上一页
        </button>
        <span>
          第 {page} / {totalPages} 页
        </span>
        <button
          onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-35"
        >
          下一页
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-auto bg-[#0d0f13] p-6">
        <div className="flex min-h-full items-start justify-center">
          {loading ? (
            <div className="rounded-3xl border border-white/10 bg-[#15181d] px-8 py-6 text-sm text-[#8e96a3]">正在解析 PDF...</div>
          ) : (
            <canvas ref={canvasRef} className="rounded-2xl bg-white shadow-[0_24px_80px_rgba(0,0,0,0.45)]" />
          )}
        </div>
      </div>
    </section>
  );
}
