import { afterEach, describe, expect, it } from "vitest";
import { bootSitePage, createFixture } from "./site-fixtures";

let cleanupPage: (() => void) | undefined;

afterEach(() => {
  cleanupPage?.();
  cleanupPage = undefined;
});

function getElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Expected an element matching "${selector}".`);
  }
  return element;
}

describe("AMSA site renderers", () => {
  it("renders home statistics, fixtures, rankings, and fictional leaders", async () => {
    cleanupPage = await bootSitePage("home");

    expect(getElement("#season-summary").textContent).toContain("1–0");
    expect(getElement("#next-game").textContent).toContain("Other Sample School");
    expect(getElement("#last-results").textContent).toContain("Sample School");
    expect(getElement("#home-standings").textContent).toContain("Fictional Academy");
    expect(getElement("#home-power-standings").textContent).toContain("Fictional Academy");
    expect(getElement("#home-pillars").textContent).toContain("Fictional values");
    expect(getElement("#stat-leaders").textContent).toContain("Fictional Player One");
    expect(getElement("#keeper-leaders").textContent).toContain("Fictional Player Two");

    getElement<HTMLButtonElement>('#stat-leaders [data-sort="goals"]').click();
    expect(getElement("#points-heading").textContent).toBe("Goals leaders");
  });

  it("filters schedule results, upcoming fixtures, and league games", async () => {
    cleanupPage = await bootSitePage("schedule");
    const rows = () => document.querySelectorAll("#schedule-rows tr");

    expect(rows()).toHaveLength(2);
    getElement<HTMLButtonElement>('[data-schedule-filter="results"]').click();
    expect(rows()).toHaveLength(1);
    expect(getElement("#schedule-rows").textContent).toContain("W 2-1");

    getElement<HTMLButtonElement>('[data-schedule-filter="upcoming"]').click();
    expect(rows()).toHaveLength(1);
    expect(getElement("#schedule-rows").textContent).toContain("Other Sample School");

    getElement<HTMLButtonElement>('[data-schedule-filter="league"]').click();
    expect(rows()).toHaveLength(1);
    expect(getElement("#schedule-rows").textContent).toContain("Sample School");
  });

  it("searches, filters, sorts, and expands fictional roster records", async () => {
    cleanupPage = await bootSitePage("roster");
    const rows = () => document.querySelectorAll("#roster-rows tr");
    const search = getElement<HTMLInputElement>("#roster-search");
    search.value = "Fictional Player One";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    expect(rows()).toHaveLength(1);
    expect(getElement("#roster-rows").textContent).toContain("Fictional Player One");

    search.value = "";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    const team = getElement<HTMLSelectElement>("#roster-team");
    team.value = "jv";
    team.dispatchEvent(new Event("change", { bubbles: true }));
    expect(rows()).toHaveLength(1);
    expect(getElement("#roster-rows").textContent).toContain("Fictional Player Two");

    team.value = "all";
    team.dispatchEvent(new Event("change", { bubbles: true }));
    getElement<HTMLButtonElement>('#roster-head [data-sort="name"]').click();
    expect(rows()[0].textContent).toContain("Fictional Player Two");
    getElement<HTMLButtonElement>(
      '[data-expand-player="fictional-player-1"]',
    ).click();
    expect(document.querySelectorAll("#roster-rows tr.roster-history-row")).toHaveLength(
      2,
    );
  });

  it("renders a selected player profile and a safe missing-player state", async () => {
    cleanupPage = await bootSitePage(
      "player",
      createFixture(),
      "id=fictional-player-1",
    );
    expect(getElement("h1").textContent).toBe("Fictional Player One");
    expect(document.title).toBe("Fictional Player One | AMSA Girls Soccer");
    expect(getElement("#player-profile").textContent).toContain("Career stats");

    cleanupPage();
    cleanupPage = await bootSitePage("player", createFixture(), "id=not-found");
    expect(getElement("h1").textContent).toBe("Player not found");
    expect(getElement("#player-profile").textContent).toContain(
      "Choose a player from the active roster.",
    );
  });

  it("builds handbook contents links and closes the compact table of contents", async () => {
    cleanupPage = await bootSitePage("handbook", createFixture(), "", true);

    const details = getElement<HTMLDetailsElement>("#handbook-toc-details");
    expect(details.open).toBe(false);
    expect(getElement("#handbook-content").textContent).toContain("Fictional chapter");
    expect(getElement("#handbook-toc").textContent).toContain("Fictional section");
    const sectionLink = getElement<HTMLAnchorElement>(
      '#handbook-toc a[href="#section-one"]',
    );
    sectionLink.addEventListener(
      "click",
      (event) => event.preventDefault(),
      { once: true, capture: true },
    );
    sectionLink.click();
    expect(details.open).toBe(false);
  });

  it("switches resources and loads the flyer only when selected", async () => {
    cleanupPage = await bootSitePage("resources");

    const scholarship = getElement<HTMLElement>("#scholarship-details");
    const flyer = getElement<HTMLElement>("#program-flyer");
    const viewer = getElement<HTMLIFrameElement>("#program-flyer-pdf-viewer");
    expect(scholarship.hidden).toBe(false);
    expect(flyer.hidden).toBe(true);
    expect(getElement("#scholarship-toc").textContent).toContain(
      "Fictional details",
    );

    getElement<HTMLButtonElement>(
      '[data-resource-tab="program-flyer"]',
    ).click();
    expect(scholarship.hidden).toBe(true);
    expect(flyer.hidden).toBe(false);
    expect(viewer.dataset.loaded).toBe("true");
    expect(viewer.getAttribute("src")).toContain("/26-27/Resources/");
  });

  it("toggles current and historic rankings and handles a missing division", async () => {
    cleanupPage = await bootSitePage("rankings");

    expect(getElement("#ranking-summary").textContent).toContain("Fictional Academy");
    expect(getElement("#ranking-html-document").textContent).toContain(
      "Power Rankings",
    );

    const view = getElement<HTMLSelectElement>("#ranking-view");
    view.value = "historic";
    view.dispatchEvent(new Event("change", { bubbles: true }));
    expect(
      getElement<HTMLElement>('[data-ranking-view-panel="historic"]').hidden,
    ).toBe(false);
    expect(getElement("#historic-ranking-rows").querySelectorAll("tr")).toHaveLength(
      2,
    );

    const division = getElement<HTMLSelectElement>("#live-division");
    division.value = "3";
    division.dispatchEvent(new Event("change", { bubbles: true }));
    expect(getElement("#ranking-html-document").textContent).toContain(
      "unavailable in the site data",
    );
  });

  it("updates the selected coach printable and its PDF links", async () => {
    cleanupPage = await bootSitePage("coach-printables");

    const buttons = document.querySelectorAll<HTMLButtonElement>("[data-pdf]");
    expect(buttons[0].classList.contains("is-selected")).toBe(true);
    buttons[1].click();
    expect(getElement("#printable-title").textContent).toBe("JV coach game log");
    expect(getElement("#printable-open").getAttribute("href")).toContain(
      "AMSA%202026-27%20Game%20Log%20-%20Coaches%20-%20JV.pdf#page=1",
    );
  });
});
