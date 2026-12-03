import { describe, it, expect, vi } from "vite-plus/test";
import { manualChunks } from "./rolldown-manual-chunks";

describe("manualChunks", () => {
  it("should convert object-based manualChunks to groups format", () => {
    const result = manualChunks({
      vendor: ["react", "react-dom"],
      router: ["react-router-dom"],
    });

    expect(result.groups).toHaveLength(2);
    expect(result.groups[0].name).toBe("vendor");
    expect(result.groups[1].name).toBe("router");
    expect(result.groups[0].priority).toBe(100);
    expect(result.groups[1].priority).toBe(99);
  });

  it("should generate correct regex patterns for node_modules matching", () => {
    const result = manualChunks({
      react: ["react"],
    });

    expect(result.groups[0].test).toBeInstanceOf(RegExp);
    // Test that it matches node_modules/react paths
    expect(result.groups[0].test.test("node_modules/react")).toBe(true);
    expect(result.groups[0].test.test("node_modules/react/")).toBe(true);
    expect(result.groups[0].test.test("/home/node_modules/react/index.js")).toBe(true);
    expect(result.groups[0].test.test("node_modules\\react")).toBe(true);
  });

  it("should handle multiple packages in a single chunk", () => {
    const result = manualChunks({
      deps: ["lodash", "axios", "moment"],
    });

    expect(result.groups).toHaveLength(1);
    expect(result.groups[0].name).toBe("deps");
  });

  it("should escape special regex characters in package names", () => {
    const result = manualChunks({
      scoped: ["@babel/core", "@emotion/react"],
    });

    expect(result.groups[0].test).toBeInstanceOf(RegExp);
    // Should handle @ character
    expect(() => result.groups[0].test.test("node_modules/@babel/core")).not.toThrow();
  });

  it("should warn on function-based manualChunks", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const result = manualChunks(() => null);

    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining("Function-based manualChunks cannot be fully converted"),
    );
    expect(result.groups).toHaveLength(0);

    warnSpy.mockRestore();
  });

  it("should maintain priority order for multiple chunks", () => {
    const result = manualChunks({
      a: ["pkg-a"],
      b: ["pkg-b"],
      c: ["pkg-c"],
    });

    expect(result.groups[0].priority).toBe(100);
    expect(result.groups[1].priority).toBe(99);
    expect(result.groups[2].priority).toBe(98);
  });
});
