import { readFileSync } from "node:fs";
import path from "node:path";
import { vi } from "vitest";

type Stats = Record<string, number | string | null>;

type Player = {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  team: string;
  grade?: number;
  position: string;
  jersey: string;
  varsityJersey?: string;
  jvJersey?: string;
  gradYear: number;
  captain?: boolean;
  season: Stats;
  career?: Stats;
};

type SeasonRecord = {
  id: string;
  season: string;
  name: string;
  team?: string;
  grade?: number;
  position?: string;
  jersey?: string;
  gradYear?: number;
  captain?: boolean;
  seasonStats?: Stats;
  career?: Stats;
};

type ScheduleGame = {
  date: string;
  time: string;
  homeAway: string;
  opponent: string;
  location: string;
  result: string;
  type: string;
  goalsFor: number;
  goalsAgainst: number;
  forfeit?: boolean;
  tgStoryUrl?: string;
  veoRecordingUrl?: string;
};

type RankingRow = {
  school: string;
  rank: number;
  wins: number;
  losses: number;
  ties: number;
  averageMargin: number;
  opponentRating: number;
  rating: number;
};

type LeaderRanks = {
  points?: Record<string, number>;
  keepers?: Record<string, number>;
};

type SitePage =
  | "home"
  | "schedule"
  | "roster"
  | "player"
  | "handbook"
  | "resources"
  | "rankings"
  | "coach-printables"
  | "unknown";

type BeforeScript = (body: HTMLElement) => void | (() => void);

export type AmsaFixture = {
  schedule: ScheduleGame[];
  players: Player[];
  seasonPlayers: SeasonRecord[] | null;
  ranking: {
    school: string;
    division: number;
    rank: number;
    record: string;
    rating: number;
    updated: string;
  };
  rankingsByDivision: Record<string, RankingRow[] | string | null> | null;
  historicRankings:
    | Array<{
        season: string;
        division: number;
        rank: number;
        wins: number;
        losses: number;
        ties: number;
        scoreDiff: number;
        opponentRating: number;
        finalRating: number;
      }>
    | null;
  standings: {
    source: string;
    group: string;
    url: string;
    updated: string;
    teams: Array<{
      team: string;
      isAmsa: boolean;
      league: string;
      overall: string;
      home: string;
      away: string;
      goalsFor: number;
      goalsAgainst: number;
    }>;
  } | null;
  tgLeaders: {
    url: string;
    updated: string;
    cmas?: LeaderRanks;
    cmacD?: LeaderRanks;
    points?: Record<string, number>;
    keepers?: Record<string, number>;
  } | null;
  scheduleUpdated: string;
  statsWorkbookUpdated: string;
  handbookHtml: string;
  scholarshipHtml: string;
  powerRankingAliases?: Record<string, string>;
};

function localDateOffset(offset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

const firstPlayer: Player = {
  id: "fictional-player-1",
  name: "Fictional Player One",
  firstName: "Fictional",
  lastName: "Player One",
  team: "Varsity",
  grade: 11,
  position: "Forward",
  jersey: "9",
  gradYear: 2028,
  captain: true,
  season: {
    starts: 1,
    appearances: 1,
    goals: 2,
    assists: 1,
    points: 3,
    goalkeeperMinutes: 0,
    saves: 0,
    goalsAgainst: 0,
    goalkeeperGames: 0,
    gaa: null,
  },
  career: {
    varsitySeasons: 2,
    starts: 2,
    appearances: 2,
    goals: 3,
    assists: 1,
    points: 4,
    goalkeeperMinutes: 0,
    saves: 0,
    goalsAgainst: 0,
    goalkeeperGames: 0,
    gaa: null,
  },
};

const secondPlayer: Player = {
  id: "fictional-player-2",
  name: "Fictional Player Two",
  firstName: "Fictional",
  lastName: "Player Two",
  team: "Swinger A",
  grade: 10,
  position: "Keeper",
  jersey: "unknown",
  varsityJersey: "12",
  jvJersey: "4",
  gradYear: 2029,
  season: {
    starts: 1,
    appearances: 1,
    goals: 0,
    assists: 1,
    points: 1,
    goalkeeperMinutes: 80,
    saves: 4,
    goalsAgainst: 1,
    goalkeeperGames: 1,
    gaa: 1,
  },
  career: {
    varsitySeasons: 1,
    starts: 1,
    appearances: 1,
    goals: 0,
    assists: 1,
    points: 1,
    goalkeeperMinutes: 80,
    saves: 4,
    goalsAgainst: 1,
    goalkeeperGames: 1,
    gaa: 1,
  },
};

export function createFixture(
  overrides: Partial<AmsaFixture> = {},
): AmsaFixture {
  const pastSeasonStats = { ...firstPlayer.season, goals: 1, points: 1 };
  const rankingRows: RankingRow[] = [
    {
      school: "Fictional Academy",
      rank: 2,
      wins: 1,
      losses: 0,
      ties: 0,
      averageMargin: 1.25,
      opponentRating: 4.5,
      rating: 5.75,
    },
    {
      school: "Sample School",
      rank: 3,
      wins: 1,
      losses: 1,
      ties: 0,
      averageMargin: 0.5,
      opponentRating: 3.5,
      rating: 4,
    },
  ];

  return {
    schedule: [
      {
        date: localDateOffset(-1),
        time: "4:00 PM",
        homeAway: "vs",
        opponent: "Sample School",
        location: "Fictional Field",
        result: "W 2-1",
        type: "League",
        goalsFor: 2,
        goalsAgainst: 1,
      },
      {
        date: localDateOffset(1),
        time: "4:30 PM",
        homeAway: "at",
        opponent: "Other Sample School",
        location: "Sample Field",
        result: "",
        type: "Non-League",
        goalsFor: 0,
        goalsAgainst: 0,
      },
    ],
    players: [firstPlayer, secondPlayer],
    seasonPlayers: [
      {
        id: firstPlayer.id,
        season: "2026-27",
        name: firstPlayer.name,
        team: firstPlayer.team,
        grade: firstPlayer.grade,
        position: firstPlayer.position,
        jersey: firstPlayer.jersey,
        gradYear: firstPlayer.gradYear,
        captain: firstPlayer.captain,
        seasonStats: firstPlayer.season,
        career: firstPlayer.career,
      },
      {
        id: firstPlayer.id,
        season: "2025-26",
        name: firstPlayer.name,
        team: firstPlayer.team,
        grade: 10,
        position: firstPlayer.position,
        jersey: firstPlayer.jersey,
        gradYear: firstPlayer.gradYear,
        seasonStats: pastSeasonStats,
        career: firstPlayer.career,
      },
      {
        id: secondPlayer.id,
        season: "2026-27",
        name: secondPlayer.name,
        team: secondPlayer.team,
        grade: secondPlayer.grade,
        position: secondPlayer.position,
        jersey: secondPlayer.jersey,
        gradYear: secondPlayer.gradYear,
        seasonStats: secondPlayer.season,
        career: secondPlayer.career,
      },
    ],
    ranking: {
      school: "Fictional Academy",
      division: 4,
      rank: 2,
      record: "1-0-0",
      rating: 5.75,
      updated: "2026-10-01",
    },
    rankingsByDivision: { "4": rankingRows },
    historicRankings: [
      {
        season: "2025-26",
        division: 4,
        rank: 5,
        wins: 2,
        losses: 1,
        ties: 0,
        scoreDiff: 0.25,
        opponentRating: 3.25,
        finalRating: 3.5,
      },
    ],
    standings: {
      source: "Fictional League",
      group: "D",
      url: "https://example.test/standings",
      updated: "2026-10-01",
      teams: [
        {
          team: "Fictional Academy",
          isAmsa: true,
          league: "1-0-0",
          overall: "1-0-0",
          home: "1-0-0",
          away: "0-0-0",
          goalsFor: 2,
          goalsAgainst: 1,
        },
        {
          team: "Sample School",
          isAmsa: false,
          league: "0-1-0",
          overall: "0-1-0",
          home: "0-0-0",
          away: "0-1-0",
          goalsFor: 1,
          goalsAgainst: 2,
        },
      ],
    },
    tgLeaders: {
      url: "https://example.test/leaders",
      updated: "2026-10-01",
      cmas: {
        points: { [firstPlayer.id]: 1 },
        keepers: { [secondPlayer.id]: 1 },
      },
      cmacD: {
        points: { [firstPlayer.id]: 2 },
        keepers: { [secondPlayer.id]: 2 },
      },
    },
    scheduleUpdated: "2026-10-01",
    statsWorkbookUpdated: "2026-10-01",
    handbookHtml:
      '<section id="pillars"><div class="handbook-topic"><h4>Fictional values</h4><ul><li><strong>Teamwork</strong> comes first.</li></ul></div></section><section class="handbook-chapter" id="chapter-one" data-title="Fictional chapter"><h2>Fictional chapter</h2><section class="handbook-section" id="section-one" data-title="Fictional section"><h3>Fictional section</h3></section></section>',
    scholarshipHtml:
      '<section class="handbook-chapter" id="scholarship-chapter" data-title="Fictional scholarship"><h2>Fictional scholarship</h2><section class="handbook-section" id="scholarship-section" data-title="Fictional details"><h3>Fictional details</h3></section></section>',
    ...overrides,
  };
}

export async function bootSitePage(
  page: SitePage,
  fixture: AmsaFixture = createFixture(),
  search = "",
  compact = false,
  beforeScript?: BeforeScript,
): Promise<() => void> {
  vi.resetModules();
  const templatePage = page === "unknown" ? "schedule" : page;
  const templatePath =
    templatePage === "home"
      ? path.join(process.cwd(), "legacy", "index.html")
      : path.join(process.cwd(), "public", `${templatePage}.html`);
  const html = readFileSync(templatePath, "utf8");
  const bodyMarkup = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1];
  if (!bodyMarkup) {
    throw new Error(`Could not find the ${page} page body.`);
  }

  document.body.innerHTML = bodyMarkup;
  document.body.dataset.page = page === "coach-printables" ? "printables" : page;
  const restoreSetup = beforeScript?.(document.body);
  window.history.replaceState(null, "", `/${page}.html${search ? `?${search}` : ""}`);
  Reflect.set(window, "AMSA_DATA", fixture);
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (media: string) => ({
      matches: compact,
      media,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => true,
    }),
  });
  Object.defineProperty(window, "CSS", {
    configurable: true,
    value: { escape: (value: string) => value },
  });

  const listeners: Array<
    [
      string,
      EventListenerOrEventListenerObject,
      boolean | AddEventListenerOptions | undefined,
    ]
  > = [];
  const originalAddEventListener = window.addEventListener;
  Object.defineProperty(window, "addEventListener", {
    configurable: true,
    value: (
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions,
    ) => {
      listeners.push([type, listener, options]);
      originalAddEventListener.call(window, type, listener, options);
    },
  });

  try {
    // @ts-expect-error The legacy browser script is intentionally not an ES module.
    await import("../public/assets/site.js");
  } finally {
    Object.defineProperty(window, "addEventListener", {
      configurable: true,
      value: originalAddEventListener,
    });
  }

  return () => {
    listeners.forEach(([type, listener, options]) => {
      window.removeEventListener(type, listener, options);
    });
    restoreSetup?.();
  };
}
