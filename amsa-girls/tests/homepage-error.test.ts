import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

describe("AMSA legacy homepage source validation", () => {
  it("reports when the legacy homepage has no body markup", async () => {
    const temporaryRoot = mkdtempSync(path.join(os.tmpdir(), "amsa-homepage-"));
    const cwd = vi.spyOn(process, "cwd").mockReturnValue(temporaryRoot);

    try {
      mkdirSync(path.join(temporaryRoot, "legacy"));
      writeFileSync(
        path.join(temporaryRoot, "legacy", "index.html"),
        "<html><head></head></html>",
      );
      vi.resetModules();
      await expect(import("../app/page")).rejects.toThrow(
        "Could not find the legacy AMSA homepage body.",
      );
    } finally {
      cwd.mockRestore();
      rmSync(temporaryRoot, { recursive: true, force: true });
      vi.resetModules();
    }
  });
});
