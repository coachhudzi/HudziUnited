import { beforeEach, describe, expect, it, vi } from "vitest";

describe("AMSA browser scripts", () => {
  beforeEach(() => {
    vi.resetModules();
    document.body.innerHTML = "";
    Reflect.deleteProperty(window, "AMSA_DATA");
  });

  it("shows a clear error when the site dataset is unavailable", async () => {
    document.body.dataset.page = "schedule";

    // @ts-expect-error The legacy browser script is intentionally not an ES module.
    await import("../public/assets/site.js");

    expect(document.querySelector(".load-error")?.textContent).toContain(
      "Site data is unavailable.",
    );
  });

  it("loads the shipped dataset collections without snapshotting player details", async () => {
    // @ts-expect-error The data asset is a side-effect-only browser script.
    await import("../public/assets/data.js");

    const data = Reflect.get(window, "AMSA_DATA");
    expect(data).not.toBeNull();
    expect(typeof data).toBe("object");
    if (typeof data !== "object" || data === null) {
      throw new Error("The AMSA data script did not create its data object.");
    }
    expect(Array.isArray(Reflect.get(data, "players"))).toBe(true);
  });
});
