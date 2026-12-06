import { afterEach, describe, expect, it, vi } from "vitest";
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

describe("AMSA legacy page edge cases", () => {
  it("handles unknown page renderers and hero markup variants", async () => {
    cleanupPage = await bootSitePage(
      "unknown",
      createFixture(),
      "",
      false,
      (body) => {
        body.innerHTML = '<section class="page-hero"><h1> </h1></section>';
        const originalScrollY = window.scrollY;
        Object.defineProperty(window, "scrollY", {
          configurable: true,
          writable: true,
          value: 25,
        });
        return () => {
          Object.defineProperty(window, "scrollY", {
            configurable: true,
            writable: true,
            value: originalScrollY,
          });
        };
      },
    );

    const hero = getElement<HTMLElement>(".page-hero");
    expect(hero.classList.contains("is-condensed")).toBe(true);
    expect(getElement(".page-hero-condensed-title").textContent).toBe(
      "AMSA Girls Soccer",
    );
    window.scrollY = 0;
    window.dispatchEvent(new Event("scroll"));
    expect(hero.classList.contains("is-condensed")).toBe(false);

    cleanupPage();
    cleanupPage = await bootSitePage(
      "unknown",
      createFixture(),
      "",
      false,
      (body) => {
        body.innerHTML = '<section class="page-hero"></section>';
      },
    );
    expect(getElement(".page-hero-condensed-title").textContent).toBe(
      "AMSA Girls Soccer",
    );

    cleanupPage();
    cleanupPage = await bootSitePage(
      "unknown",
      createFixture(),
      "",
      false,
      (body) => {
        body.innerHTML = "";
      },
    );
    expect(document.querySelector(".page-hero-condensed-title")).toBeNull();
  });

  it("renders mixed home results, standings places, and opponent ranking fallbacks", async () => {
    const base = createFixture();
    const standings = base.standings;
    if (!standings) {
      throw new Error("The base fixture must include standings.");
    }
    const rankingRows = base.rankingsByDivision?.["4"];
    if (!Array.isArray(rankingRows)) {
      throw new Error("The base fixture must include ranking rows.");
    }

    const schedule = [
      {
        ...base.schedule[0],
        date: "2026-11-10",
        opponent: "Blue Hills Regional Tech School",
        result: "W 2-0",
        forfeit: true,
      },
      {
        ...base.schedule[0],
        date: "2026-11-12",
        opponent: "Rockland High School",
        result: "L 0-1",
        tgStoryUrl: "https://example.test/fictional-story",
        veoRecordingUrl: "https://example.test/fictional-recording",
      },
      {
        ...base.schedule[0],
        date: "2026-11-13",
        opponent: "Sample School",
        result: "T 1-1",
      },
      { ...base.schedule[1], opponent: "Sample School", type: "League" },
      { ...base.schedule[1], opponent: "Empty Alias School", type: "League" },
      { ...base.schedule[1], opponent: "Duplicate School" },
      { ...base.schedule[1], opponent: "No Rating School" },
    ];
    const fixture = createFixture({
      schedule,
      ranking: {
        ...base.ranking,
        school: "Unlisted fictional school",
        rank: 3,
        updated: "",
      },
      rankingsByDivision: {
        "4": [
          ...rankingRows,
          {
            ...rankingRows[1],
            school: "No Rating School",
            rating: Number.NaN,
          },
          ...[1, 2].map(() => ({
            ...rankingRows[1],
            school: "Duplicate School",
          })),
          { ...rankingRows[1], school: "" },
        ],
        "5": [{ ...rankingRows[1], school: "" }],
      },
      powerRankingAliases: {
        "Sample School": "Fictional Academy",
        "Empty Alias School": "",
      },
      standings: {
        ...standings,
        teams: [
          standings.teams[1],
          { ...standings.teams[1], team: "Empty Alias School" },
          standings.teams[0],
        ],
      },
    });

    cleanupPage = await bootSitePage("home", fixture);

    expect(getElement("#season-summary").textContent).toContain("1–1–1");
    expect(getElement("#season-summary").textContent).toContain("/ 3rd");
    expect(getElement("#next-game").textContent).toContain("Next game");
    expect(getElement("#next-game").textContent).toContain("League");
    const upcomingRankings = getElement("#next-game").textContent;
    expect(upcomingRankings).toContain("Duplicate School");
    expect(upcomingRankings).toContain("No Rating School");
    expect(
      getElement("#next-game").querySelectorAll(".is-unmatched"),
    ).toHaveLength(3);
    expect(getElement("#last-results").querySelector(".playoff-badge")).not.toBeNull();
    expect(getElement("#last-results").querySelector(".forfeit-badge")).not.toBeNull();
    expect(getElement("#last-results").querySelector(".veo-recording-link")).not.toBeNull();
    expect(getElement("#home-power-standings").textContent).toContain(
      "Sample School",
    );
  });

  it("uses ranking fallbacks when the current school and historic rows are missing", async () => {
    const base = createFixture();
    const standings = base.standings;
    const fixture = createFixture({
      ranking: {
        ...base.ranking,
        school: "Missing Fictional School",
        updated: "not-a-date",
      },
      rankingsByDivision: { "4": "malformed ranking collection" },
      historicRankings: [],
      standings: standings
        ? {
            ...standings,
            teams: standings.teams.map((team, index) => ({
              ...team,
              isAmsa: false,
              league: "",
              overall: index === 0 ? "1-x" : team.overall,
              home: index === 0 ? "1-0-1" : team.home,
            })),
          }
        : null,
    });

    cleanupPage = await bootSitePage(
      "rankings",
      fixture,
      "",
      false,
      (body) => body.querySelector("#division-four-ranking-open")?.remove(),
    );
    expect(getElement("#historic-ranking-rows").textContent).toContain(
      "Historic power-ranking data is unavailable",
    );
    expect(getElement("#ranking-html-document").textContent).toContain(
      "unavailable in the site data",
    );

    const division = getElement<HTMLSelectElement>("#live-division");
    division.value = "3";
    division.dispatchEvent(new Event("change", { bubbles: true }));
    expect(getElement("#ranking-html-document").textContent).toContain(
      "unavailable in the site data",
    );
  });

  it("handles missing player labels and profile fields without inventing statistics", async () => {
    const base = createFixture();
    const activePlayer = {
      ...base.players[0],
      name: "",
      firstName: "",
      lastName: "",
      team: "Swing",
      jersey: "",
      varsityJersey: "unknown",
      jvJersey: "",
      position: "",
      grade: undefined,
      captain: false,
      career: undefined,
      season: { ...base.players[0].season, gaa: "not-a-number" },
    };
    const fixture = createFixture({
      players: [activePlayer, base.players[1]],
      seasonPlayers: [
        {
          id: activePlayer.id,
          season: "",
          name: "Fictional Historical Record",
          team: "Swing",
          career: { ...base.players[0].career },
          seasonStats: {
            ...base.players[0].season,
            starts: null,
            appearances: "",
            gaa: "not-a-number",
          },
        },
        {
          id: base.players[1].id,
          season: "2026-27",
          name: base.players[1].name,
          team: base.players[1].team,
          seasonStats: base.players[1].season,
        },
      ],
    });

    cleanupPage = await bootSitePage(
      "player",
      fixture,
      `id=${activePlayer.id}`,
    );

    expect(getElement(".profile-avatar").textContent).toBe("A");
    expect(getElement("#player-profile").textContent).toContain("Swing");
    expect(getElement("#player-profile").textContent).toContain("Career stats");
    expect(getElement("#player-profile").textContent).toContain("not-a-number");
  });

  it("renders historical statistics and falls back when a season label is empty", async () => {
    cleanupPage = await bootSitePage(
      "player",
      createFixture({
        players: [],
        seasonPlayers: [
          {
            id: "fictional-historical-scorer",
            season: "2024-25",
            name: "Fictional Historical Scorer",
            team: "Varsity",
            seasonStats: { goals: 2, points: 3 },
            career: { goals: 4, points: 6 },
          },
        ],
      }),
      "id=fictional-historical-scorer",
    );
    expect(getElement("#player-profile").textContent).toContain(
      "Season totals recorded for 2024-25 in the multi-year statistics workbook",
    );

    cleanupPage();
    cleanupPage = await bootSitePage(
      "player",
      createFixture({
        players: [],
        seasonPlayers: [
          {
            id: "fictional-empty-season-player",
            season: "",
            name: "Fictional Empty Season",
          },
        ],
      }),
      "id=fictional-empty-season-player",
    );
    expect(getElement("#player-profile").textContent).toContain(" stats");
  });

  it("renders an empty schedule when standings are unavailable", async () => {
    cleanupPage = await bootSitePage(
      "schedule",
      createFixture({ schedule: [], standings: null }),
    );
    expect(getElement("#schedule-record").textContent).toBe("Overall 0–0");
    expect(getElement("#schedule-rows").textContent).toBe("");
  });

  it("formats second- and fourth-place standings ordinals", async () => {
    const base = createFixture();
    const standings = base.standings;
    const rankingRows = base.rankingsByDivision?.["4"];
    if (!standings) {
      throw new Error("The base fixture must include standings.");
    }
    if (!Array.isArray(rankingRows)) {
      throw new Error("The base fixture must include ranking rows.");
    }

    cleanupPage = await bootSitePage(
      "home",
      createFixture({
        ranking: { ...base.ranking, school: "" },
        rankingsByDivision: {
          "4": [...rankingRows, { ...rankingRows[0], school: "" }],
        },
        standings: {
          ...standings,
          teams: [standings.teams[1], standings.teams[0]],
        },
      }),
    );
    expect(getElement("#season-summary").textContent).toContain("/ 2nd");

    cleanupPage();
    cleanupPage = await bootSitePage(
      "home",
      createFixture({
        standings: {
          ...standings,
          teams: [
            standings.teams[1],
            { ...standings.teams[1], team: "Fictional Third School" },
            { ...standings.teams[1], team: "Fictional Fourth School" },
            standings.teams[0],
          ],
        },
      }),
    );
    expect(getElement("#season-summary").textContent).toContain("/ 4th");
  });

  it("sorts scoring and goalkeeper tables across tied and unavailable ranks", async () => {
    const base = createFixture();
    const scorer = (id: string, name: string, stats: Record<string, number | string | null>) => ({
      ...base.players[0],
      id,
      name,
      firstName: name.split(" ")[0],
      lastName: name.split(" ").slice(1).join(" "),
      team: "Varsity",
      season: { ...base.players[0].season, ...stats },
      career: { ...base.players[0].career },
    });
    const fixture = createFixture({
      players: [
        scorer("fictional-scorer-one", "Fictional Scorer One", {
          goals: 2,
          assists: 1,
          points: 3,
          goalkeeperMinutes: 0,
          saves: 0,
          goalsAgainst: 0,
        }),
        scorer("fictional-scorer-two", "Fictional Scorer Two", {
          goals: 2,
          assists: 1,
          points: 3,
          goalkeeperMinutes: 80,
          saves: 0,
          goalsAgainst: 0,
          gaa: null,
        }),
        scorer("fictional-scorer-three", "Fictional Scorer Three", {
          goals: 1,
          assists: 2,
          points: 5,
          appearances: 2,
          goalkeeperMinutes: 160,
          saves: 3,
          goalsAgainst: 2,
          gaa: 1,
        }),
        scorer("fictional-scorer-four", "Fictional Scorer Four", {
          goals: 1,
          assists: 1,
          points: 2,
          appearances: 1,
          goalkeeperMinutes: 80,
          saves: 0,
          goalsAgainst: 0,
          gaa: null,
        }),
        scorer("fictional-scorer-five", "Fictional Scorer Five", {
          goals: 1,
          assists: 1,
          points: 2,
          appearances: 1,
          goalkeeperMinutes: 80,
          saves: 2,
          goalsAgainst: 2,
          gaa: 1,
        }),
      ],
      tgLeaders: {
        url: "https://example.test/fictional-leaders",
        updated: "",
        points: {
          "fictional-scorer-one": 1,
          "fictional-scorer-two": 2,
          "fictional-scorer-three": Number.NaN,
        },
        keepers: { "fictional-scorer-two": 1 },
      },
    });

    cleanupPage = await bootSitePage("home", fixture);
    const scoring = getElement("#stat-leaders");
    const keepers = getElement("#keeper-leaders");

    scoring.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    getElement<HTMLButtonElement>('#stat-leaders [data-sort="goals"]').click();
    getElement<HTMLButtonElement>('#stat-leaders [data-sort="goals"]').click();
    getElement<HTMLButtonElement>('#stat-leaders [data-sort="assists"]').click();
    getElement<HTMLButtonElement>('#stat-leaders [data-sort="appearances"]').click();
    getElement<HTMLButtonElement>('#stat-leaders [data-sort="cmasRank"]').click();
    getElement<HTMLButtonElement>('#stat-leaders [data-sort="cmasRank"]').click();
    getElement<HTMLButtonElement>('#stat-leaders [data-sort="cmasRank"]').click();
    getElement<HTMLButtonElement>('#stat-leaders [data-sort="cmacDRank"]').click();
    expect(scoring.textContent).toContain("Fictional Scorer Four");
    expect(scoring.textContent).toContain("--");

    keepers.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    getElement<HTMLButtonElement>('#keeper-leaders [data-sort="name"]').click();
    getElement<HTMLButtonElement>('#keeper-leaders [data-sort="gaa"]').click();
    getElement<HTMLButtonElement>('#keeper-leaders [data-sort="games"]').click();
    getElement<HTMLButtonElement>('#keeper-leaders [data-sort="saves"]').click();
    getElement<HTMLButtonElement>('#keeper-leaders [data-sort="goalsAgainst"]').click();
    getElement<HTMLButtonElement>('#keeper-leaders [data-sort="savePct"]').click();
    getElement<HTMLButtonElement>('#keeper-leaders [data-sort="cmasRank"]').click();
    getElement<HTMLButtonElement>('#keeper-leaders [data-sort="cmasRank"]').click();
    getElement<HTMLButtonElement>('#keeper-leaders [data-sort="cmacDRank"]').click();
    expect(keepers.textContent).toContain("Fictional Scorer Three");
    expect(keepers.textContent).toContain("—");
  });

  it("synchronizes roster scrolling and the accessible sticky header", async () => {
    const fixture = createFixture();
    cleanupPage = await bootSitePage(
      "roster",
      fixture,
      "",
      false,
      () => {
        const dimensions = [
          ["#roster-table-scroll", { scrollWidth: 900, clientWidth: 300 }],
          ["#roster-top-scroll", { scrollWidth: 900, clientWidth: 300 }],
        ] as const;
        dimensions.forEach(([selector, values]) => {
          const element = getElement<HTMLElement>(selector);
          Object.entries(values).forEach(([key, value]) => {
            Object.defineProperty(element, key, {
              configurable: true,
              writable: true,
              value,
            });
          });
        });

        const rectangles: Array<[string, DOMRect]> = [
          [".site-header", new DOMRect(0, 0, 1000, 40)],
          [".page-hero", new DOMRect(0, 0, 1000, 100)],
          ["#roster-head", new DOMRect(10, 70, 900, 20)],
          ["#roster-table-scroll", new DOMRect(10, 0, 900, 300)],
        ];
        rectangles.forEach(([selector, rectangle]) => {
          Object.defineProperty(getElement(selector), "getBoundingClientRect", {
            configurable: true,
            value: () => rectangle,
          });
        });
      },
    );

    const topScroll = getElement<HTMLElement>("#roster-top-scroll");
    const tableScroll = getElement<HTMLElement>("#roster-table-scroll");
    const stickyHead = getElement<HTMLElement>("#roster-sticky-head");
    expect(topScroll.hidden).toBe(false);
    expect(getElement("#roster-top-scroll-content").getAttribute("style")).toContain(
      "width: 900px",
    );
    expect(stickyHead.hidden).toBe(false);
    expect(
      getElement<HTMLButtonElement>(
        '#roster-sticky-head-row [data-sort="team"]',
      ).tabIndex,
    ).toBe(-1);

    topScroll.scrollLeft = 40;
    topScroll.dispatchEvent(new Event("scroll"));
    expect(tableScroll.scrollLeft).toBe(40);
    tableScroll.scrollLeft = 60;
    tableScroll.dispatchEvent(new Event("scroll"));
    expect(topScroll.scrollLeft).toBe(60);
    topScroll.dispatchEvent(new Event("scroll"));

    getElement<HTMLButtonElement>(
      '#roster-sticky-head-row [data-sort="team"]',
    ).click();
    window.dispatchEvent(new Event("resize"));
    window.dispatchEvent(new Event("pageheroresize"));
    expect(getElement("#roster-sticky-table colgroup")).not.toBeNull();

    cleanupPage();
    cleanupPage = await bootSitePage(
      "roster",
      fixture,
      "",
      false,
      (body) => {
        body.querySelector(".site-header")?.remove();
        body.querySelector(".page-hero")?.classList.remove("page-hero");
      },
    );
    expect(getElement<HTMLElement>("#roster-sticky-head").hidden).toBe(true);
  });

  it("filters and sorts sparse roster records without losing accessible controls", async () => {
    const base = createFixture();
    const seasonPlayers = base.seasonPlayers;
    if (!seasonPlayers) {
      throw new Error("The base fixture must include season records.");
    }
    const players = [
      {
        ...base.players[0],
        name: "Fictional Roster One",
        firstName: "Fictional",
        lastName: "Roster One",
        team: "",
        position: "",
        jersey: "unknown",
        varsityJersey: "",
        jvJersey: "unknown",
        grade: undefined,
        gradYear: Number.NaN,
        career: undefined,
        season: { ...base.players[0].season, goals: "unknown", points: 0 },
      },
      {
        ...base.players[1],
        name: "Fictional Roster Two",
        team: "Swing",
        position: "",
        jersey: "unknown",
        varsityJersey: "",
        jvJersey: "",
        gradYear: new Date().getFullYear() - 1,
        career: undefined,
      },
      {
        ...base.players[0],
        id: "fictional-roster-three",
        name: "Fictional A Roster Three",
        firstName: "Fictional",
        lastName: "A Roster Three",
        team: "Development",
        position: "Defender",
        jersey: "8",
        grade: 9,
        career: {
          ...base.players[0].career,
          varsitySeasons: 2,
          goals: 2,
          points: 5,
        },
      },
    ];

    cleanupPage = await bootSitePage(
      "roster",
      createFixture({
        players,
        seasonPlayers: [
          ...seasonPlayers,
          {
            id: "fictional-player-2",
            season: "",
            name: "Fictional Roster Two",
            team: "Swing",
          },
          {
            id: "fictional-roster-three",
            season: "",
            name: "Fictional A Roster Three",
            team: "Development",
            seasonStats: { points: "unknown" },
          },
        ],
      }),
    );
    expect(getElement("#roster-rows").textContent).toContain("—");

    const search = getElement<HTMLInputElement>("#roster-search");
    search.value = "swing";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    expect(getElement("#roster-rows").textContent).toContain(
      "Fictional Roster Two",
    );
    search.value = "";
    search.dispatchEvent(new Event("input", { bubbles: true }));

    const team = getElement<HTMLSelectElement>("#roster-team");
    for (const value of ["varsity", "jv", "swingers"]) {
      team.value = value;
      team.dispatchEvent(new Event("change", { bubbles: true }));
      expect(getElement("#roster-rows").textContent).toContain(
        "Fictional Roster Two",
      );
    }
    team.value = "all";
    team.dispatchEvent(new Event("change", { bubbles: true }));

    const expand = getElement<HTMLButtonElement>(
      '[data-expand-player="fictional-player-1"]',
    );
    expect(expand.getAttribute("aria-label")).toContain("2 seasons");
    expand.click();
    getElement<HTMLButtonElement>(
      '[data-expand-player="fictional-player-1"]',
    ).click();
    expect(
      document.querySelectorAll("#roster-rows tr.roster-history-row"),
    ).toHaveLength(0);

    for (const key of [
      "name",
      "season",
      "team",
      "position",
      "number",
      "years",
      "gradYear",
      "seasonGoals",
      "careerGoals",
      "grade",
    ]) {
      getElement<HTMLButtonElement>(
        `#roster-head [data-sort="${key}"]`,
      ).click();
    }
    getElement("#roster-head").dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );
    getElement("#roster-rows").dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );

    const season = getElement<HTMLSelectElement>("#roster-season");
    season.value = "2026-27";
    season.dispatchEvent(new Event("change", { bubbles: true }));
    expect(getElement<HTMLElement>("#roster-count").hidden).toBe(false);
    search.value = "Fictional Roster Two";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    expect(getElement("#roster-rows").textContent).toContain(
      "Fictional Roster Two",
    );
    search.value = "";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    season.value = "";
    season.dispatchEvent(new Event("change", { bubbles: true }));
    getElement<HTMLButtonElement>('#roster-head [data-sort="season"]').click();
    expect(getElement("#roster-rows").textContent).toContain(
      "Fictional A Roster Three",
    );
    season.value = "career";
    season.dispatchEvent(new Event("change", { bubbles: true }));
    getElement<HTMLButtonElement>('#roster-head [data-sort="name"]').click();
    getElement<HTMLButtonElement>(
      '#roster-head [data-sort="careerGoals"]',
    ).click();
  });

  it("sorts empty career values after numeric roster statistics", async () => {
    const base = createFixture();
    const numericPlayer = {
      ...base.players[0],
      id: "fictional-numeric-career",
      name: "Fictional A Career",
      career: { ...base.players[0].career, goals: 5 },
    };
    const emptyPlayer = {
      ...base.players[1],
      id: "fictional-empty-career",
      name: "Fictional B Career",
      career: undefined,
    };
    cleanupPage = await bootSitePage(
      "roster",
      createFixture({
        players: [numericPlayer, emptyPlayer],
        seasonPlayers: [
          {
            id: numericPlayer.id,
            season: "2026-27",
            name: numericPlayer.name,
            career: numericPlayer.career,
          },
          {
            id: emptyPlayer.id,
            season: "2026-27",
            name: emptyPlayer.name,
          },
        ],
      }),
    );

    getElement<HTMLButtonElement>(
      '#roster-head [data-sort="careerGoals"]',
    ).click();
    const rows = document.querySelectorAll("#roster-rows tr");
    expect(rows[0].textContent).toContain("Fictional A Career");
    expect(rows[1].textContent).toContain("Fictional B Career");
  });

  it("does not reposition a sticky header without a first column heading", async () => {
    cleanupPage = await bootSitePage(
      "roster",
      createFixture(),
      "",
      false,
      () => {
        const head = getElement<HTMLElement>("#roster-head");
        Object.defineProperty(head, "innerHTML", {
          configurable: true,
          get: () => "",
          set: () => undefined,
        });
        const rectangles: Array<[string, DOMRect]> = [
          [".site-header", new DOMRect(0, 0, 1000, 40)],
          [".page-hero", new DOMRect(0, 0, 1000, 100)],
          ["#roster-head", new DOMRect(10, 70, 900, 20)],
          ["#roster-table-scroll", new DOMRect(10, 0, 900, 300)],
        ];
        rectangles.forEach(([selector, rectangle]) => {
          Object.defineProperty(getElement(selector), "getBoundingClientRect", {
            configurable: true,
            value: () => rectangle,
          });
        });
      },
    );

    expect(getElement<HTMLElement>("#roster-sticky-head").hidden).toBe(false);
    expect(getElement("#roster-sticky-head-row").innerHTML).toBe("");
  });

  it("omits unavailable home panels and empty leader tables safely", async () => {
    const base = createFixture();
    cleanupPage = await bootSitePage(
      "home",
      createFixture({
        schedule: [base.schedule[0]],
        players: base.players.map((player) => ({
          ...player,
          season: {
            ...player.season,
            goals: 0,
            assists: 0,
            points: 0,
            goalkeeperMinutes: 0,
          },
        })),
        standings: null,
        seasonPlayers: null,
        rankingsByDivision: null,
        ranking: { ...base.ranking, rank: 99, updated: "" },
        tgLeaders: null,
        statsWorkbookUpdated: "",
      }),
      "pdf=1",
      false,
      (body) => {
        [
          "#tg-results-page-link",
          "#last-results",
          "#home-standings",
          "#home-power-standings",
          "#home-pillars",
        ].forEach((selector) => body.querySelector(selector)?.remove());
        body.querySelector(".home-pdf-page-two-header")?.remove();
      },
    );

    expect(getElement("#stat-leaders").textContent).toContain(
      "No season totals are available yet",
    );
    expect(getElement("#keeper-leaders").textContent).toContain(
      "No goalkeeper totals are available yet",
    );
    expect(getElement("#next-game").textContent).toContain(
      "No upcoming fixtures",
    );
  });

  it("renders handbook inline markup and desktop table-of-contents fallbacks", async () => {
    const handbookHtml = `
      <section id="pillars">
        <div class="handbook-topic"><ul><li>Plain &amp; text<br><strong>bold</strong><b>stronger</b><em>emphasis</em><i>italic</i><a href="#ignored">linked</a><!--ignored--></li></ul></div>
      </section>
      <section class="handbook-chapter" id="untitled-chapter">
        <h2>Untitled chapter</h2>
      </section>
      <section class="handbook-chapter" id="chapter-with-section" data-title="Fictional &amp; chapter">
        <section class="handbook-section" id="untitled-section"><h3>Untitled section</h3></section>
      </section>`;
    const fixture = createFixture({ handbookHtml });
    const animationFrames: FrameRequestCallback[] = [];

    cleanupPage = await bootSitePage("home", fixture);
    const pillars = getElement("#home-pillars");
    expect(pillars.innerHTML).toContain("<br>");
    expect(pillars.innerHTML).toContain("<strong>bold</strong>");
    expect(pillars.innerHTML).toContain("linked");
    expect(pillars.querySelector("a")).toBeNull();
    expect(pillars.querySelector("h3")?.textContent).toBe("");

    cleanupPage();
    cleanupPage = await bootSitePage(
      "handbook",
      fixture,
      "",
      false,
      () => {
        const originalDescriptor = Object.getOwnPropertyDescriptor(
          window,
          "requestAnimationFrame",
        );
        Object.defineProperty(window, "requestAnimationFrame", {
          configurable: true,
          value: (callback: FrameRequestCallback) => {
            animationFrames.push(callback);
            return animationFrames.length;
          },
        });
        return () => {
          if (originalDescriptor) {
            Object.defineProperty(
              window,
              "requestAnimationFrame",
              originalDescriptor,
            );
          } else {
            Reflect.deleteProperty(window, "requestAnimationFrame");
          }
        };
      },
    );

    const details = getElement<HTMLDetailsElement>("#handbook-toc-details");
    const toc = getElement("#handbook-toc");
    expect(details.open).toBe(true);
    expect(toc.textContent).toContain("Fictional & chapter");
    toc.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    const chapterLink = toc.querySelector("a");
    chapterLink?.addEventListener(
      "click",
      (event) => event.preventDefault(),
      { once: true, capture: true },
    );
    chapterLink?.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true }),
    );
    expect(details.open).toBe(true);

    document
      .querySelectorAll(".handbook-chapter, .handbook-section")
      .forEach((target) => {
        Object.defineProperty(target, "getBoundingClientRect", {
          configurable: true,
          value: () => new DOMRect(0, 200, 400, 40),
        });
      });
    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("scroll"));
    expect(animationFrames).toHaveLength(1);
    animationFrames[0](0);
    expect(
      toc.querySelector('a[href="#untitled-chapter"]')?.classList.contains(
        "is-active",
      ),
    ).toBe(true);
    window.dispatchEvent(new Event("scroll"));
    expect(animationFrames).toHaveLength(2);
    animationFrames[1](0);
  });

  it("keeps resource navigation safe when no tab is initially selected", async () => {
    cleanupPage = await bootSitePage(
      "resources",
      createFixture({
        scholarshipHtml:
          '<section class="handbook-chapter" id="fictional-award"><h2>Fictional award</h2><section class="handbook-section" id="award-details"><h3>Fictional details</h3></section></section><section class="handbook-chapter" id="no-sections"><h2>No sections listed</h2></section>',
      }),
      "",
      false,
      (body) => {
        body
          .querySelectorAll<HTMLButtonElement>("[data-resource-tab]")
          .forEach((button) => button.setAttribute("aria-pressed", "false"));
      },
    );

    const scholarshipButton = getElement<HTMLButtonElement>(
      '[data-resource-tab="scholarship-details"]',
    );
    expect(scholarshipButton.getAttribute("aria-pressed")).toBe("true");

    const toc = getElement("#scholarship-toc");
    const scrollIntoView = vi.fn();
    Object.defineProperty(getElement("#award-details"), "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
    });
    toc.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    getElement<HTMLAnchorElement>(
      '#scholarship-toc a[href="#award-details"]',
    ).click();
    expect(scrollIntoView).toHaveBeenCalledWith({
      behavior: "smooth",
      block: "start",
    });

    const viewer = getElement<HTMLIFrameElement>(
      "#program-flyer-pdf-viewer",
    );
    const flyerLink = getElement<HTMLAnchorElement>(
      "#program-flyer-pdf-link",
    );
    getElement<HTMLButtonElement>(
      '[data-resource-tab="program-flyer"]',
    ).click();
    const loadedSource = viewer.getAttribute("src");
    const loadedLink = flyerLink.getAttribute("href");
    getElement<HTMLButtonElement>(
      '[data-resource-tab="program-flyer"]',
    ).click();
    expect(viewer.dataset.loaded).toBe("true");
    expect(viewer.getAttribute("src")).toBe(loadedSource);
    expect(flyerLink.getAttribute("href")).toBe(loadedLink);
  });

  it("shows historic ranking fallbacks for invalid years and absent data", async () => {
    const base = createFixture();
    const standings = base.standings;
    if (!standings) {
      throw new Error("The base fixture must include standings.");
    }

    cleanupPage = await bootSitePage(
      "rankings",
      createFixture({
        ranking: { ...base.ranking, updated: "not-a-date" },
        standings: {
          ...standings,
          teams: standings.teams.map((team, index) => ({
            ...team,
            isAmsa: false,
            league: "",
            overall: index === 0 ? "1-x" : team.overall,
            home: index === 0 ? "1-0-1" : team.home,
          })),
        },
      }),
    );
    expect(getElement("#historic-ranking-rows").textContent).toContain(
      "Historic power-ranking data is unavailable",
    );
    expect(getElement("#ranking-html-document").textContent).toContain(
      "not-a-date",
    );

    cleanupPage();
    cleanupPage = await bootSitePage(
      "rankings",
      createFixture({
        ranking: { ...base.ranking, updated: "2026-10-01" },
        historicRankings: null,
        standings: null,
      }),
    );
    expect(getElement("#historic-ranking-rows").textContent).toContain(
      "Historic power-ranking data is unavailable",
    );
  });

  it("leaves printable controls unchanged when the shell has no PDF choices", async () => {
    cleanupPage = await bootSitePage(
      "coach-printables",
      createFixture(),
      "",
      false,
      (body) => {
        body
          .querySelectorAll("[data-pdf]")
          .forEach((button) => button.remove());
      },
    );

    expect(getElement("#printable-title").textContent).toBe(
      "Varsity coach game log",
    );
    expect(
      getElement<HTMLIFrameElement>("#printable-frame").getAttribute("src"),
    ).toBeNull();
  });
});
