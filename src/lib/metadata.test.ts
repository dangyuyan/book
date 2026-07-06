import { describe, expect, it } from "vitest";
import { parseMetadataFromFileName, parseMetadataFromPdf, parseMetadataFromText } from "@/lib/metadata";

describe("metadata parser", () => {
  it("从文件名中提取作者和标题", () => {
    expect(parseMetadataFromFileName("刘慈欣 - 三体.txt")).toMatchObject({
      title: "三体",
      author: "刘慈欣",
      confidence: "medium",
    });
  });

  it("从 TXT 内容首段中提取作者和标题", () => {
    expect(
      parseMetadataFromText(
        ["活着", "作者：余华", "", "第一章"].join("\n"),
        "novel.txt",
      ),
    ).toMatchObject({
      title: "活着",
      author: "余华",
      confidence: "high",
    });
  });

  it("优先使用 PDF 元数据", () => {
    expect(
      parseMetadataFromPdf(
        {
          info: {
            Title: "雪国",
            Author: "川端康成",
          },
        },
        "book.pdf",
      ),
    ).toMatchObject({
      title: "雪国",
      author: "川端康成",
      confidence: "high",
    });
  });
});
