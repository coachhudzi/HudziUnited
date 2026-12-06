import { afterEach, describe, expect, it } from "vitest";
import {
  bootSitePage,
  createFixture,
} from "./site-fixtures";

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

describe("AMSA fallback and alternate data states", () => {
  it("renders the home PDF view with empty-season and missing-data fallbacks", async () => {
    const base = createFixture();
    const player = base.players[0];
    const fixture = createFixture({
      schedule: [],
      players: [
        {
          ...player,
          name: `Fictional <Player> & "One" 'Guest'`,
          jersey: "",
          varsityJersey: "",
          season: { ...player.season, goals: 1, points: 1 },
        },
      ],
      seasonPlayers: [],
      standings: null,
      rankingsByDivision: {},
      tgLeaders: {
        url: "",
        updated: "",
        cmas: { points: {}, keepers: {} },
        cmacD: { points: {}, keepers: {} },
      },
      statsWorkbookUpdated: "",
      handbookHtml: "",
    });

    cleanupPage = await bootSitePage("home", fixture, "pdf=1");

    expect(getElement("#season-summary").textContent).toContain("Unavailable");
    expect(getElement("#season-summary").textContent).toContain("— GF / game");
    expect(getElement("#next-game").textContent).toContain(
      "No upcoming fixtures",
    );
    expect(getElement("#last-results").textContent).toContain(
      "No completed results",
    );
    expect(getElement("#home-standings").textContent).toContain(
      "League standings are unavailable",
    );
    expect(getElement("#home-power-standings").textContent).toContain(
      "Power rankings are unavailable",
    );
    expect(getElement("#stat-leaders").textContent).toContain(
      `Fictional <Player> & "One" 'Guest'`,
    );
    expect(getElement("#stat-leaders").innerHTML).toContain(
      `Fictional &lt;Player&gt; &amp; "One" 'Guest'`,
    );
    expect(getElement("#stat-leaders").querySelector("a")).toBeNull();
    expect(getElement("#stat-leaders").textContent).toContain(
      "dated date unavailable",
    );
    expect(getElement("#keeper-leaders").textContent).toContain(
      "No goalkeeper totals",
    );
    expect(getElement("#home-pillars").textContent).toContain(
      "Pillars section is unavailable",
    );
  });

  it("formats draws and scrimmages without counting scrimmage results", async () => {
    const base = createFixture();
    const standings = base.standings;
    if (!standings) {
      throw new Error("The base fixture must include standings.");
    }
    const fixture = createFixture({
      schedule: [
        ...base.schedule,
        {
          ...base.schedule[0],
          date: "2026-11-01",
          opponent: "Fictional Scrimmage School",
          result: "W 1-0",
          type: "Scrimmage",
        },
        {
          ...base.schedule[0],
          date: "2026-11-02",
          opponent: "Fictional Loss School",
          result: "L 0-2",
          type: "League",
          forfeit: true,
          tgStoryUrl: "https://example.test/fictional-story",
          veoRecordingUrl: "https://example.test/fictional-recording",
        },
        {
          ...base.schedule[0],
          date: "2026-11-03",
          opponent: "Fictional Draw School",
          result: "T 1-1",
          type: "League",
        },
        {
          ...base.schedule[0],
          date: "2026-11-10",
          opponent: "Blue Hills Regional Tech School",
          result: "W 2-0",
          type: "League",
        },
        { ...base.schedule[1], opponent: "", type: "League" },
      ],
      standings: {
        ...standings,
        teams: standings.teams.map((team) =>
          team.isAmsa ? { ...team, league: "" } : team,
        ),
      },
    });

    cleanupPage = await bootSitePage("schedule", fixture);

    expect(getElement("#schedule-record").textContent).toContain(
      "Overall 2–1–1",
    );
    expect(getElement("#schedule-rows").textContent).toContain("Scrimmage");
    expect(getElement(".result-loss").textContent).toBe("L 0-2");
    expect(getElement(".result-draw").textContent).toBe("T 1-1");
    expect(getElement(".forfeit-badge").textContent).toBe("Forfeit");
    expect(getElement(".playoff-badge").textContent).toBe("Playoffs");
    expect(getElement(".veo-recording-link").getAttribute("rel")).toBe(
      "noopener noreferrer",
    );
    expect(getElement(".game-writeup-link").getAttribute("href")).toBe(
      "https://example.test/fictional-story",
    );
  });

  it("shows a historic profile when season and career statistics are absent", async () => {
    const fixture = createFixture({
      players: [],
      seasonPlayers: [
        {
          id: "fictional-former-player",
          season: "2024-25",
          name: "Fictional Former Player",
          team: "Varsity",
        },
      ],
    });

    cleanupPage = await bootSitePage(
      "player",
      fixture,
      "id=fictional-former-player",
    );

    expect(getElement("h1").textContent).toBe("Fictional Former Player");
    expect(getElement("#player-profile").textContent).toContain(
      "Most recent season",
    );
    expect(getElement("#player-profile").textContent).toContain(
      "No season totals are available",
    );
    expect(getElement("#player-profile").textContent).toContain(
      "No career totals were found",
    );
  });

  it("renders current swinger profile labels and statistics", async () => {
    cleanupPage = await bootSitePage(
      "player",
      createFixture(),
      "id=fictional-player-2",
    );

    expect(getElement("#player-profile").textContent).toContain(
      "JV statistics were not available",
    );
    const teamTags = Array.from(
      document.querySelectorAll("#player-profile .profile-meta .profile-tag"),
      (tag) => tag.textContent,
    );
    expect(teamTags).toContain("Varsity");
    expect(teamTags).toContain("JV");
    expect(teamTags).toContain("Swinger A");
    expect(getElement("#player-profile").textContent).toContain("GAA");
  });

  it("keeps roster edge cases sortable, filterable, and expandable", async () => {
    const base = createFixture();
    const players = base.players.map((player, index) => ({
      ...player,
      team: index === 0 ? "Development" : "Swinger",
      jersey: "unknown",
      varsityJersey: "",
      jvJersey: index === 0 ? "" : "4",
      position: index === 0 ? "" : player.position,
      gradYear: new Date().getFullYear() - 1,
      career: undefined,
      season: { ...player.season, goals: 0, assists: 0, points: 0 },
    }));

    cleanupPage = await bootSitePage("roster", createFixture({ players }));
    const search = getElement<HTMLInputElement>("#roster-search");
    search.value = "no matching player";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    expect(getElement("#roster-rows").textContent).toContain(
      "No players match those filters",
    );

    search.value = "";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    getElement<HTMLButtonElement>('#roster-head [data-sort="team"]').click();
    expect(getElement("#roster-rows").textContent).toContain(
      "Development",
    );
    expect(getElement("#roster-rows").textContent).toContain("JV #4");

    const season = getElement<HTMLSelectElement>("#roster-season");
    season.value = "career";
    season.dispatchEvent(new Event("change", { bubbles: true }));
    getElement<HTMLButtonElement>(
      '[data-expand-player="fictional-player-1"]',
    ).click();
    expect(getElement("#roster-rows").textContent).toContain("Grad");
    expect(
      document.querySelectorAll("#roster-rows tr.roster-history-row"),
    ).toHaveLength(2);

    search.value = "no matching player";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    search.value = "";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    expect(
      document.querySelectorAll("#roster-rows tr.roster-history-row"),
    ).toHaveLength(0);

    const team = getElement<HTMLSelectElement>("#roster-team");
    team.value = "swingers";
    team.dispatchEvent(new Event("change", { bubbles: true }));
    expect(getElement("#roster-rows").textContent).toContain("Fictional Player Two");
  });

  it("shows the 12th-place ordinal and safely formats malformed league records", async () => {
    const base = createFixture();
    const standings = base.standings;
    if (!standings) {
      throw new Error("The base fixture must include standings.");
    }
    const otherTeams = Array.from({ length: 11 }, (_, index) => ({
      ...standings.teams[1],
      team: `Fictional League School ${index + 1}`,
    }));
    const fixture = createFixture({
      standings: {
        ...standings,
        teams: [
          ...otherTeams,
          { ...standings.teams[0], league: "not-a-record" },
        ],
      },
    });

    cleanupPage = await bootSitePage("home", fixture);

    expect(getElement("#season-summary").textContent).toContain(
      "not-a-record / 12th",
    );
    expect(getElement("#home-standings").textContent).toContain(
      "not-a-record",
    );
  });

  it("shows document fallbacks on desktop when handbook sources are empty", async () => {
    cleanupPage = await bootSitePage(
      "handbook",
      createFixture({ handbookHtml: "" }),
    );
    expect(getElement("#handbook-content").textContent).toContain(
      "handbook content could not be loaded",
    );
    expect(getElement<HTMLDetailsElement>("#handbook-toc-details").open).toBe(
      true,
    );
    expect(getElement("#handbook-toc").textContent).toBe("");

    cleanupPage();
    cleanupPage = await bootSitePage(
      "resources",
      createFixture({ scholarshipHtml: "" }),
    );
    expect(getElement("#scholarship-content").textContent).toContain(
      "document could not be loaded",
    );
    getElement<HTMLButtonElement>(
      '[data-resource-tab="program-flyer"]',
    ).click();
    getElement<HTMLButtonElement>(
      '[data-resource-tab="scholarship-details"]',
    ).click();
    expect(getElement("#scholarship-content").textContent).toContain(
      "document could not be loaded",
    );
  });

  it("shows an empty history state when historical ranking data is unavailable", async () => {
    const base = createFixture();
    const fixture = createFixture({
      ranking: { ...base.ranking, updated: "" },
      historicRankings: [],
    });

    cleanupPage = await bootSitePage("rankings", fixture);
    expect(getElement("#ranking-html-document").textContent).toContain(
      "date unavailable",
    );
    const view = getElement<HTMLSelectElement>("#ranking-view");
    view.value = "historic";
    view.dispatchEvent(new Event("change", { bubbles: true }));

    expect(getElement("#historic-ranking-rows").textContent).toContain(
      "Historic power-ranking data is unavailable",
    );
  });
});
