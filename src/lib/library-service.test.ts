import { describe, expect, it } from "vitest";
import { normalizeTagNames } from "@/lib/library-service";

describe("library service", () => {
  it("规范化标签名称并去重", () => {
    expect(normalizeTagNames([" 文学 ", "已购", "", "文学", "已购 "])).toEqual(["文学", "已购"]);
  });
});
