import { describe, expect, it } from "vitest";
import { buildImportCandidates } from "@/lib/importer";

const createFile = (name: string, type: string, path?: string) => {
  const file = new File(["demo"], name, { type }) as File & { webkitRelativePath?: string };
  if (path) {
    file.webkitRelativePath = path;
  }
  return file;
};

describe("import candidate builder", () => {
  it("保留 txt 和 pdf 为独立条目", () => {
    const candidates = buildImportCandidates([
      createFile("活着.txt", "text/plain"),
      createFile("科幻.pdf", "application/pdf"),
    ]);

    expect(candidates).toHaveLength(2);
    expect(candidates.map((item) => item.format)).toEqual(["txt", "pdf"]);
  });

  it("按目录聚合漫画图片", () => {
    const candidates = buildImportCandidates([
      createFile("001.jpg", "image/jpeg", "灌篮高手/001.jpg"),
      createFile("002.jpg", "image/jpeg", "灌篮高手/002.jpg"),
      createFile("cover.jpg", "image/jpeg", "孤独摇滚/cover.jpg"),
    ]);

    expect(candidates).toHaveLength(2);
    expect(candidates[0]).toMatchObject({
      format: "image",
      name: "灌篮高手",
    });
    expect(candidates[0].files).toHaveLength(2);
    expect(candidates[1].name).toBe("孤独摇滚");
  });
});
