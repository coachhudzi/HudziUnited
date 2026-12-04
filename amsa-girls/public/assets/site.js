(function () {
  "use strict";

  const data = window.AMSA_DATA;
  if (!data) {
    document.body.insertAdjacentHTML("afterbegin", '<p class="load-error">Site data is unavailable. Keep assets/data.js beside this page.</p>');
    return;
  }

  const page = document.body.dataset.page;
  const isHomePdfExport = page === "home" && new URLSearchParams(window.location.search).get("pdf") === "1";
  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === page) link.setAttribute("aria-current", "page");
  });

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
  const number = (value) => Number.isFinite(Number(value)) ? Number(value) : 0;
  const withPdfPageWidth = (url) => `${url.split("#", 1)[0]}#page=1&zoom=page-width&view=FitH`;
  const ordinal = (value) => {
    const n = Number(value);
    const suffix = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
    return `${n}${suffix}`;
  };
  const displayDate = (iso, options = { month: "short", day: "numeric" }) => {
    const date = new Date(`${iso}T12:00:00`);
    return Number.isNaN(date.getTime()) ? iso : new Intl.DateTimeFormat("en-US", options).format(date);
  };
  const initials = (player) => `${(player.firstName || player.name || "A").charAt(0)}${(player.lastName || "").charAt(0)}`.toUpperCase();
  const playerHref = (player) => `player.html?id=${encodeURIComponent(player.id)}`;
  const isSwinger = (player) => /^swing(?:er)?/i.test(player.team || "");
  const teamMemberships = (player) => isSwinger(player) ? ["Varsity", "JV"] : [player.team];
  const teamLabel = (player) => isSwinger(player) ? `Varsity Swinger ${/^swinger/i.test(player.team) ? player.team : ""}` : player.team;
  const activePlayers = new Map(data.players.map((player) => [player.id, player]));
  const seasonPlayers = Array.isArray(data.seasonPlayers) ? data.seasonPlayers : [];
  const seasons = [...new Set(seasonPlayers.map((player) => player.season).filter(Boolean))]
    .sort((a, b) => b.localeCompare(a));
  const currentSeason = seasons[0] || "";
  const allSeasonPlayers = seasonPlayers.map((player) => {
    const activePlayer = player.season === currentSeason ? activePlayers.get(player.id) : null;
    return {
      ...player,
      ...(activePlayer || {}),
      season: player.season,
      seasonStats: activePlayer?.season || player.seasonStats
    };
  });
  const currentSeasonPlayerIds = new Set(allSeasonPlayers
    .filter((player) => player.season === currentSeason)
    .map((player) => player.id));
  data.players.forEach((player) => {
    if (!currentSeasonPlayerIds.has(player.id)) {
      allSeasonPlayers.push({ ...player, season: currentSeason, seasonStats: player.season });
    }
  });
  const knownJersey = (value) => value && !/^unk/i.test(String(value).trim()) ? String(value).trim() : "";
  const varsityJersey = (player) => knownJersey(player.varsityJersey) || (isSwinger(player) ? "" : knownJersey(player.jersey));
  const jerseyTags = (player) => {
    if (!isSwinger(player)) return knownJersey(player.jersey) ? [`#${knownJersey(player.jersey)}`] : [];
    return [["Varsity", knownJersey(player.varsityJersey)], ["JV", knownJersey(player.jvJersey)]]
      .filter(([, value]) => value).map(([team, value]) => `${team} #${value}`);
  };
  const leaderName = (player) => {
    const jersey = varsityJersey(player);
    const name = escapeHtml(player.name);
    const playerLink = isHomePdfExport ? `<span>${name}</span>` : `<a href="${playerHref(player)}">${name}</a>`;
    return `${playerLink}${jersey ? ` <span class="jersey-number">#${escapeHtml(jersey)}</span>` : ""}`;
  };
  const formatRecord = (value) => {
    const [wins, losses, ties] = String(value || "").split("-").map(Number);
    return Number.isFinite(wins) && Number.isFinite(losses) ? `${wins}–${losses}${ties ? `–${ties}` : ""}` : String(value || "");
  };
  const standings = data.standings && Array.isArray(data.standings.teams) ? data.standings : null;
  const amsaStanding = standings ? standings.teams.find((team) => team.isAmsa) : null;
  const leagueOpponents = standings ? standings.teams.filter((team) => !team.isAmsa).map((team) => team.team.toLowerCase()) : [];
  const isLeagueGame = (game) => game.type !== "Scrimmage" && leagueOpponents.some((team) => String(game.opponent || "").toLowerCase().startsWith(team));
  const playoffGameKeys = new Set(["2026-11-10|Blue Hills Regional Tech School", "2026-11-12|Rockland High School"]);
  const isPlayoffGame = (game) => playoffGameKeys.has(`${game.date}|${game.opponent}`);
  const normalizePowerRankingName = (name) => String(name || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\b(?:middle\s+high\s+school|high\s+school|school|regional|reg|vocational|voc|technical|tech|rvt)\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
  const powerRankingAliases = new Map(Object.entries(data.powerRankingAliases || {})
    .map(([opponent, school]) => [normalizePowerRankingName(opponent), String(school || "")]));
  const powerRankingCandidates = new Map();
  Object.entries(data.rankingsByDivision || {}).forEach(([division, teams]) => {
    if (!Array.isArray(teams)) return;
    teams.forEach((team) => {
      const key = normalizePowerRankingName(team.school);
      if (!key) return;
      if (!powerRankingCandidates.has(key)) powerRankingCandidates.set(key, []);
      powerRankingCandidates.get(key).push({ ...team, division: Number(division) });
    });
  });
  const powerRankingMarkup = (schoolName) => {
    const opponentKey = normalizePowerRankingName(schoolName);
    const mappedSchool = powerRankingAliases.get(opponentKey);
    const rankingKey = normalizePowerRankingName(mappedSchool || schoolName);
    const matches = powerRankingCandidates.get(rankingKey) || [];
    if (matches.length !== 1) return '<span class="opponent-ranking is-unmatched">MIAA ranking unavailable</span>';
    const ranking = matches[0];
    const rating = Number(ranking.rating);
    if (!Number.isFinite(rating)) return '<span class="opponent-ranking is-unmatched">MIAA ranking unavailable</span>';
    return `<span class="opponent-ranking">DIV ${escapeHtml(ranking.division)} - Rank ${escapeHtml(ranking.rank)} - PR ${rating.toFixed(4)}</span>`;
  };
  const opponentPowerRankingMarkup = (game) => powerRankingMarkup(game.opponent);
  const veoRecordingMarkup = (game) => game.veoRecordingUrl
    ? `<a class="text-link veo-recording-link" href="${escapeHtml(game.veoRecordingUrl)}" target="_blank" rel="noopener noreferrer">Watch VEO Recording <span aria-hidden="true">↗</span></a>`
    : "";
  const leagueRecordText = () => amsaStanding ? `${formatRecord(amsaStanding.league)} league` : "";
  const renderStandingsTable = (includeGoalStats = false, includePowerRankings = false) => {
    const columns = ["Team", "League", "All", "Home", "Away"];
    if (includeGoalStats) columns.push("GF", "GA");
    const rows = standings.teams.map((team) => `<tr class="${team.isAmsa ? "is-amsa" : ""}"><th scope="row">${escapeHtml(team.team)}${includePowerRankings ? powerRankingMarkup(team.team) : ""}</th><td class="league-cell">${escapeHtml(formatRecord(team.league))}</td><td>${escapeHtml(formatRecord(team.overall))}</td><td>${escapeHtml(formatRecord(team.home))}</td><td>${escapeHtml(formatRecord(team.away))}</td>${includeGoalStats ? `<td>${number(team.goalsFor)}</td><td>${number(team.goalsAgainst)}</td>` : ""}</tr>`).join("");
    return `<div class="table-scroll" role="region" aria-label="Telegram and Gazette standings" tabindex="0"><table class="data-table standings-table"><caption class="visually-hidden">Telegram and Gazette girls soccer league standings</caption><thead><tr>${columns.map((column) => `<th scope="col">${column}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
  };
  const record = () => {
    const decided = data.schedule.filter((game) => game.result && game.type !== "Scrimmage");
    return decided.reduce((totals, game) => {
      const result = game.result.charAt(0);
      if (result === "W") totals.wins += 1;
      if (result === "L") totals.losses += 1;
      if (result === "T") totals.ties += 1;
      return totals;
    }, { wins: 0, losses: 0, ties: 0 });
  };
  const sortHeader = (column, state, align = "right") => {
    const active = state.key === column.key;
    const ariaSort = active ? (state.dir === "asc" ? "ascending" : "descending") : "none";
    const indicator = active ? (state.dir === "asc" ? "▲" : "▼") : "↕";
    const label = column.headerHtml || escapeHtml(column.label);
    const accessibleLabel = escapeHtml(column.title || column.label);
    const headerLabel = column.title ? `<abbr title="${accessibleLabel}">${label}</abbr>` : label;
    return `<th scope="col" class="sortable${active ? " is-sorted" : ""}${align === "left" ? " align-left" : ""}" aria-sort="${ariaSort}"><button type="button" class="sort-button" data-sort="${column.key}" aria-label="Sort by ${accessibleLabel}">${headerLabel}<span class="sort-indicator" aria-hidden="true">${indicator}</span></button></th>`;
  };
  const nextSort = (state, column) => state.key === column.key
    ? { key: column.key, dir: state.dir === "asc" ? "desc" : "asc" }
    : { key: column.key, dir: column.defaultDir || "desc" };

  function renderHome() {
    const season = record();
    const played = data.schedule.filter((game) => game.result && game.type !== "Scrimmage");
    const goalsFor = played.reduce((sum, game) => sum + number(game.goalsFor), 0);
    const goalsAgainst = played.reduce((sum, game) => sum + number(game.goalsAgainst), 0);
    const goalsForPerGame = played.length ? (goalsFor / played.length).toFixed(2) : "—";
    const goalsAgainstPerGame = played.length ? (goalsAgainst / played.length).toFixed(2) : "—";
    const standingsPlace = standings && amsaStanding
      ? standings.teams.findIndex((team) => team.isAmsa) + 1
      : 0;
    const varsityCount = data.players.filter((player) => teamMemberships(player).includes("Varsity")).length;
    const jvCount = data.players.filter((player) => teamMemberships(player).includes("JV")).length;
    const swingerCount = data.players.filter(isSwinger).length;
    const values = [
      {
        label: "Overall Record",
        value: `${season.wins}–${season.losses}${season.ties ? `–${season.ties}` : ""}`,
        detailHtml: `<a href="https://www.arbiterlive.com/Teams/Schedule/9158757?activeEntityId=33863" target="_blank" rel="noopener noreferrer">Live Arbiter Schedule <span aria-hidden="true">↗</span></a>`
      },
      {
        label: "League Record / Place",
        labelSecondary: "CMAC-D",
        value: amsaStanding
          ? `${formatRecord(amsaStanding.league)} <span class="stat-rank-inline">/ ${standingsPlace > 0 ? ordinal(standingsPlace) : "place unavailable"}</span>`
          : "Unavailable",
        detailHtml: standings?.url
          ? `<a href="${escapeHtml(standings.url)}" target="_blank" rel="noopener noreferrer">T&amp;G Standings <span aria-hidden="true">↗</span></a>`
          : "T&amp;G standings unavailable"
      },
      {
        label: "Division Ranking",
        value: `D${escapeHtml(data.ranking.division)} <span class="stat-rank-inline">/ Rank ${escapeHtml(data.ranking.rank)}</span>`,
        detailHtml: `<a href="${escapeHtml(rankingUrl(data.ranking.division))}" target="_blank" rel="noopener noreferrer">Live Power Rankings <span aria-hidden="true">↗</span></a>`
      },
      {
        label: "Goals",
        value: `${goalsFor} GF · ${goalsAgainst} GA`,
        detailHtml: `<span class="stat-detail-link">${escapeHtml(goalsForPerGame)} GF / game · ${escapeHtml(goalsAgainstPerGame)} GA / game</span>`
      }
    ];
    document.getElementById("season-summary").innerHTML = values.map(({ label, labelSecondary, value, detail, detailHtml }) => `
      <article class="stat-card${label === "Goals" ? " stat-goals" : ""}"><span class="stat-label">${escapeHtml(label)}${labelSecondary ? `<br>${escapeHtml(labelSecondary)}` : ""}</span><strong class="stat-value">${value}</strong><span class="stat-detail">${detailHtml || escapeHtml(detail)}</span></article>
    `).join("");
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const upcoming = data.schedule.filter((game) => !game.result && new Date(`${game.date}T12:00:00`) >= now).slice(0, 4);
    const leagueDisclaimer = amsaStanding
      ? `<p class="data-note">League games count toward AMSA's ${escapeHtml(formatRecord(amsaStanding.league))} T&amp;G Division ${escapeHtml(standings.group)} record.</p>`
      : "";
    const nextGame = document.getElementById("next-game");
    if (upcoming.length) {
      nextGame.innerHTML = `<ol class="upcoming-list">${upcoming.map((game, index) => `<li class="upcoming-game${index === 0 ? " is-next" : ""}"><div class="date-badge"><small>${escapeHtml(displayDate(game.date, { weekday: "short" }))}</small><b>${escapeHtml(displayDate(game.date, { day: "numeric" }))}</b><small>${escapeHtml(displayDate(game.date, { month: "short" }))}</small></div><div class="upcoming-copy"><strong>${escapeHtml(game.homeAway)} ${escapeHtml(game.opponent)}</strong>${opponentPowerRankingMarkup(game)}<span>${escapeHtml(game.time)} · ${escapeHtml(game.location)}</span>${index === 0 || isLeagueGame(game) ? `<div class="upcoming-tags">${index === 0 ? '<b class="next-badge">Next game</b>' : ""}${isLeagueGame(game) ? '<b class="league-badge">League</b>' : ""}</div>` : ""}</div></li>`).join("")}</ol>${leagueDisclaimer}`;
    } else {
      nextGame.innerHTML = '<p class="muted">No upcoming fixtures are currently listed.</p>';
    }

    const tgResultsUrl = new URL(data.tgLeaders?.url || "https://cm.telegram.com/highschool-scores?season=202627&type=leaders&sport=girls-soccer");
    tgResultsUrl.searchParams.set("type", "teamschedule");
    tgResultsUrl.searchParams.set("school", "advanced-math-and-science");
    const tgResultsLink = document.getElementById("tg-results-page-link");
    if (tgResultsLink) tgResultsLink.href = tgResultsUrl.toString();
    const recentResults = data.schedule
      .filter((game) => game.result && game.type !== "Scrimmage")
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 4);
    const lastResults = document.getElementById("last-results");
    if (lastResults) {
      if (recentResults.length) {
        lastResults.innerHTML = `<ol class="upcoming-list results-list">${recentResults.map((game) => {
          const outcome = String(game.result).trim().charAt(0);
          const resultClass = outcome === "W" ? "result-win" : outcome === "L" ? "result-loss" : "result-draw";
          const writeup = game.tgStoryUrl
            ? `<a class="text-link" href="${escapeHtml(game.tgStoryUrl)}" target="_blank" rel="noopener noreferrer">T&amp;G Game writeup <span aria-hidden="true">↗</span></a>`
            : '<span class="result-note">T&amp;G write-up not posted</span>';
          const veoRecording = veoRecordingMarkup(game);
          const leagueBadge = isLeagueGame(game) ? '<b class="league-badge">League</b>' : "";
          const playoffBadge = isPlayoffGame(game) ? '<b class="playoff-badge">Playoffs</b>' : "";
          const forfeitBadge = game.forfeit ? '<b class="forfeit-badge">Forfeit</b>' : "";
          return `<li class="upcoming-game result-game"><div class="date-badge"><small>${escapeHtml(displayDate(game.date, { weekday: "short" }))}</small><b>${escapeHtml(displayDate(game.date, { day: "numeric" }))}</b><small>${escapeHtml(displayDate(game.date, { month: "short" }))}</small></div><div class="upcoming-copy"><strong>${escapeHtml(game.homeAway)} ${escapeHtml(game.opponent)}</strong>${opponentPowerRankingMarkup(game)}<div class="upcoming-tags"><b class="result-pill ${resultClass}">${escapeHtml(game.result)}</b>${leagueBadge}${playoffBadge}${forfeitBadge}${writeup}</div>${veoRecording}</div></li>`;
        }).join("")}</ol>${leagueDisclaimer}`;
      } else {
        lastResults.innerHTML = '<p class="muted">No completed results are currently listed.</p>';
      }
    }

    const homeStandings = document.getElementById("home-standings");
    if (homeStandings) {
      if (standings && amsaStanding) {
        homeStandings.innerHTML = `<div class="home-standings-heading"><div><p class="eyebrow">${escapeHtml(standings.source)} standings</p><h2>CMAC - ${escapeHtml(standings.group)}</h2></div><a class="text-link" href="${escapeHtml(standings.url)}" target="_blank" rel="noopener noreferrer">Open T&amp;G standings <span aria-hidden="true">↗</span></a></div>${renderStandingsTable(false, true)}<p class="data-note">Snapshot from the Telegram &amp; Gazette standings page, ${escapeHtml(displayDate(standings.updated, { year: "numeric", month: "short", day: "numeric" }))}. Open T&amp;G for current standings.</p>`;
      } else {
        homeStandings.innerHTML = '<p class="load-error">League standings are unavailable in the site data.</p>';
      }
    }

    const powerStandingsPanel = document.getElementById("home-power-standings");
    if (powerStandingsPanel) {
      const division = data.ranking?.division;
      const divisionRows = data.rankingsByDivision && data.rankingsByDivision[String(division)];
      const orderedRows = Array.isArray(divisionRows)
        ? [...divisionRows].sort((a, b) => number(a.rank) - number(b.rank))
        : [];
      const currentSchool = String(data.ranking?.school || "").trim().toLocaleLowerCase();
      const amsaIndex = orderedRows.findIndex((row) =>
        String(row.school || "").trim().toLocaleLowerCase() === currentSchool);
      const currentIndex = amsaIndex >= 0
        ? amsaIndex
        : orderedRows.findIndex((row) => number(row.rank) === number(data.ranking?.rank));
      if (currentIndex >= 0) {
        const teamsEachSide = 4;
        const firstVisibleIndex = Math.max(0, currentIndex - teamsEachSide);
        const visibleRows = orderedRows.slice(firstVisibleIndex, currentIndex + teamsEachSide + 1);
        const rankingRows = visibleRows.map((row, index) => {
          const isAmsa = firstVisibleIndex + index === currentIndex;
          return `
            <tr class="${isAmsa ? "is-amsa" : ""}">
              <td class="ranking-rank">${escapeHtml(row.rank)}</td>
              <th scope="row">${escapeHtml(row.school)}</th>
              <td class="home-power-pdf-record">${escapeHtml(row.wins)}-${escapeHtml(row.losses)}-${escapeHtml(row.ties)}</td>
              <td class="home-power-screen-only">${escapeHtml(row.wins)}</td><td class="home-power-screen-only">${escapeHtml(row.losses)}</td><td class="home-power-screen-only">${escapeHtml(row.ties)}</td>
              <td class="home-power-average-margin">${number(row.averageMargin).toFixed(4)}</td>
              <td class="home-power-screen-only">${number(row.opponentRating).toFixed(4)}</td>
              <td class="home-power-rating">${number(row.rating).toFixed(4)}</td>
            </tr>`;
        }).join("");
        const updatedText = data.ranking.updated
          ? `Snapshot updated ${escapeHtml(displayDate(data.ranking.updated, { year: "numeric", month: "short", day: "numeric" }))}. `
          : "";
        powerStandingsPanel.innerHTML = `
          <div class="home-standings-heading">
            <div><p class="eyebrow">MIAA power rankings</p><h2>Power Ranking · Division ${escapeHtml(division)}</h2></div>
            <a class="text-link" href="${escapeHtml(rankingUrl(division))}" target="_blank" rel="noopener noreferrer">Open MIAA rankings <span aria-hidden="true">↗</span></a>
          </div>
          <div class="power-standings-table-wrap">
            <table class="data-table standings-table home-power-ranking-table">
              <caption class="visually-hidden">Division ${escapeHtml(division)} power rankings showing AMSA and up to ${teamsEachSide} teams above and below</caption>
              <thead><tr><th scope="col">Rank</th><th scope="col">School</th><th scope="col" class="home-power-pdf-record">W-L-T</th><th scope="col" class="home-power-screen-only">W</th><th scope="col" class="home-power-screen-only">L</th><th scope="col" class="home-power-screen-only">T</th><th scope="col">Avg.<br>Margin</th><th scope="col" class="home-power-screen-only">Opp.<br>Rating</th><th scope="col">Rating</th></tr></thead>
              <tbody>${rankingRows}</tbody>
            </table>
          </div>
          <p class="data-note">${updatedText}Showing AMSA and up to ${teamsEachSide} teams above and below.</p>`;
      } else {
        powerStandingsPanel.innerHTML = '<p class="load-error">Power rankings are unavailable for AMSA\'s division in the site data.</p>';
      }
    }

    const scorers = data.players.filter((player) => player.season);
    const tgLeaders = data.tgLeaders || {};
    const rankValue = (source, category, player) => {
      const sourceLeaders = tgLeaders[source] || (source === "cmas" ? tgLeaders : {});
      const value = sourceLeaders[category] ? sourceLeaders[category][player.id] : null;
      return Number.isFinite(Number(value)) && value !== null ? Number(value) : null;
    };
    const rankColumns = [
      { key: "cmasRank", label: "T&G CMAS", headerHtml: "T&amp;G<br><span class=\"rank-header-label\">CMAS</span>", title: "T&G CMAS rank (MIAA table)", defaultDir: "asc", source: "cmas" },
      { key: "cmacDRank", label: "T&G CMAC-D", headerHtml: "T&amp;G<br><span class=\"rank-header-label\">CMAC-D</span>", title: "T&G CMAC-D rank", defaultDir: "asc", source: "cmacD" }
    ];
    const compareRanks = (a, b, dir) => {
      if (a === null && b === null) return 0;
      if (a === null) return 1;
      if (b === null) return -1;
      return dir === "asc" ? a - b : b - a;
    };
    const tgNote = tgLeaders.updated ? `* T&amp;G Stats are taken from the <a href="${escapeHtml(tgLeaders.url)}" target="_blank" rel="noopener noreferrer">T&amp;G girls soccer stats</a> page, snapshot dated ${escapeHtml(displayDate(tgLeaders.updated, { year: "numeric", month: "short", day: "numeric" }))};<br>* T&amp;G CMAS is the rank in the MIAA table; T&amp;G CMAC-D is the rank in the CMAC-D table` : "";
    const workbookDate = data.statsWorkbookUpdated
      ? displayDate(data.statsWorkbookUpdated, { year: "numeric", month: "short", day: "numeric" })
      : "date unavailable";
    const workbookNote = `* Varsity points and CAPs (games played) are taken from the current source workbook, dated ${escapeHtml(workbookDate)}.`;
    const scoringColumns = [
      { key: "appearances", label: "CAPs", title: "Games played", noun: "games played" },
      { key: "goals", label: "G", title: "Goals", noun: "goals" },
      { key: "assists", label: "A", title: "Assists", noun: "assists" },
      { key: "points", label: "PTS", title: "Points", noun: "points" },
      ...rankColumns
    ];
    const rankKeys = new Set(rankColumns.map((column) => column.key));
    const tiebreak = {
      goals: ["points", "assists"],
      assists: ["points", "goals"],
      points: ["goals", "assists"],
      appearances: ["points", "goals", "assists"]
    };
    let scoringSort = { key: "points", dir: "desc" };
    const statLeaders = document.getElementById("stat-leaders");
    const renderScoring = () => {
      const { key, dir } = scoringSort;
      const statKey = rankKeys.has(key) ? "points" : key;
      const column = scoringColumns.find((item) => item.key === statKey);
      const top = scorers
        .filter((player) => number(player.season.points) > 0 && number(player.season[statKey]) > 0)
        .sort((a, b) => number(b.season[statKey]) - number(a.season[statKey]) ||
          tiebreak[statKey].reduce((result, stat) => result || number(b.season[stat]) - number(a.season[stat]), 0) ||
          a.name.localeCompare(b.name))
        .slice(0, 15);
      let rank = 0;
      const ranked = top.map((player, index) => {
        if (index === 0 || number(player.season[statKey]) !== number(top[index - 1].season[statKey])) rank = index + 1;
        return {
          player,
          rank,
          cmas: rankValue("cmas", "points", player),
          cmacD: rankValue("cmacD", "points", player)
        };
      });
      if (rankKeys.has(key)) {
        const source = scoringColumns.find((item) => item.key === key).source;
        ranked.sort((a, b) => compareRanks(a[source], b[source], dir) || a.rank - b.rank);
      }
      else if (dir === "asc") ranked.reverse();
      document.getElementById("points-heading").textContent = `${column.title} leaders`;
      if (!ranked.length) {
        statLeaders.innerHTML = '<p class="muted">No season totals are available yet.</p>';
        return;
      }
      const rows = ranked.map(({ player, cmas, cmacD }) => `<tr><th scope="row">${leaderName(player)}</th>${scoringColumns.filter((item) => !rankKeys.has(item.key)).map((item) => `<td class="${item.key === key ? "points-cell" : ""}">${number(player.season[item.key])}</td>`).join("")}${rankColumns.map((item) => {
        const value = item.source === "cmas" ? cmas : cmacD;
        return `<td class="tg-rank-cell${key === item.key ? " points-cell" : ""}">${value === null ? "--" : value}</td>`;
      }).join("")}</tr>`).join("");
      statLeaders.innerHTML = `<div class="table-scroll" role="region" aria-label="Points leaders table with games played and T&amp;G CMAS and CMAC-D ranks" tabindex="0"><table class="leader-table sortable-table"><thead><tr><th scope="col">Player</th>${scoringColumns.map((item) => sortHeader(item, scoringSort)).join("")}</tr></thead><tbody>${rows}</tbody></table></div><p class="data-note">Showing up to 15 players with points &gt; 0. Select a column to sort; select again to reverse.<br>${tgNote}<br>${workbookNote}</p>`;
    };
    statLeaders.addEventListener("click", (event) => {
      const button = event.target.closest("[data-sort]");
      if (!button) return;
      scoringSort = nextSort(scoringSort, scoringColumns.find((item) => item.key === button.dataset.sort));
      renderScoring();
      statLeaders.querySelector(`[data-sort="${scoringSort.key}"]`)?.focus();
    });
    renderScoring();

    const keepers = data.players
      .filter((player) => player.season && number(player.season.goalkeeperMinutes) > 0)
      .map((player) => {
        const stats = player.season;
        const shotsFaced = number(stats.saves) + number(stats.goalsAgainst);
        return {
          player,
          name: player.name,
          minutes: number(stats.goalkeeperMinutes),
          games: number(stats.goalkeeperMinutes) / 80,
          saves: number(stats.saves),
          goalsAgainst: number(stats.goalsAgainst),
          gaa: stats.gaa === null || stats.gaa === undefined ? null : number(stats.gaa),
          savePct: shotsFaced ? number(stats.saves) / shotsFaced * 100 : null,
          cmasRank: rankValue("cmas", "keepers", player),
          cmacDRank: rankValue("cmacD", "keepers", player)
        };
      });
      const keeperColumns = [
        { key: "name", label: "Keeper", defaultDir: "asc" },
        { key: "games", label: "CAPs", title: "Games in goal (minutes ÷ 80)" },
        { key: "saves", label: "SV", title: "Saves" },
      { key: "goalsAgainst", label: "GA", title: "Goals against", defaultDir: "asc" },
      { key: "gaa", label: "GAA", title: "Goals-against average", defaultDir: "asc" },
      { key: "savePct", label: "SV%", title: "Save percentage" },
      ...rankColumns
    ];
    let keeperSort = { key: "gaa", dir: "asc" };
    const keeperLeaders = document.getElementById("keeper-leaders");
    const renderKeepers = () => {
      if (!keepers.length) {
        keeperLeaders.innerHTML = '<p class="muted">No goalkeeper totals are available yet.</p>';
        return;
      }
      const { key, dir } = keeperSort;
      const factor = dir === "asc" ? 1 : -1;
      const sorted = [...keepers].sort((a, b) => {
        if (key === "name") return factor * a.name.localeCompare(b.name);
        if (a[key] === null && b[key] === null) return a.name.localeCompare(b.name);
        if (a[key] === null) return 1;
        if (b[key] === null) return -1;
        return factor * (a[key] - b[key]) || b.minutes - a.minutes;
      });
      const cell = (value, digits, suffix = "") => value === null ? "—" : `${value.toFixed(digits)}${suffix}`;
      const rows = sorted.map((keeper) => `<tr><th scope="row">${leaderName(keeper.player)}</th><td class="${key === "games" ? "points-cell" : ""}">${keeper.games.toFixed(2).replace(/\.?0+$/, "")}</td><td class="${key === "saves" ? "points-cell" : ""}">${keeper.saves}</td><td class="${key === "goalsAgainst" ? "points-cell" : ""}">${keeper.goalsAgainst}</td><td class="${key === "gaa" ? "points-cell" : ""}">${cell(keeper.gaa, 2)}</td><td class="${key === "savePct" ? "points-cell" : ""}">${cell(keeper.savePct, 1, "%")}</td>${rankColumns.map((item) => `<td class="tg-rank-cell${key === item.key ? " points-cell" : ""}">${keeper[item.key] === null ? "--" : keeper[item.key]}</td>`).join("")}</tr>`).join("");
            keeperLeaders.innerHTML = `<div class="table-scroll" role="region" aria-label="Goalkeeper leaders table with T&amp;G CMAS and CMAC-D ranks" tabindex="0"><table class="leader-table keeper-table sortable-table"><thead><tr>${keeperColumns.map((column, index) => sortHeader(column, keeperSort, index === 0 ? "left" : "right")).join("")}</tr></thead><tbody>${rows}</tbody></table></div><p class="data-note">Top 10 by GAA. Select a column to sort; select again to reverse.<br>${tgNote}<br>${workbookNote}<br>* Games = minutes ÷ 80. Save percentage = saves ÷ (saves + goals against). GAA = Goals ÷ Games</p>`;
    };
    keeperLeaders.addEventListener("click", (event) => {
      const button = event.target.closest("[data-sort]");
      if (!button) return;
      keeperSort = nextSort(keeperSort, keeperColumns.find((item) => item.key === button.dataset.sort));
      renderKeepers();
      keeperLeaders.querySelector(`[data-sort="${keeperSort.key}"]`)?.focus();
    });
    renderKeepers();

    const pillarsPanel = document.getElementById("home-pillars");
    if (pillarsPanel) {
      const handbookDocument = new DOMParser().parseFromString(data.handbookHtml || "", "text/html");
      const pillarsSection = handbookDocument.getElementById("pillars");
      const pillarTopics = pillarsSection ? [...pillarsSection.querySelectorAll(".handbook-topic")] : [];
      const renderInline = (node) => {
        if (node.nodeType === Node.TEXT_NODE) return escapeHtml(node.nodeValue);
        if (node.nodeType !== Node.ELEMENT_NODE) return "";
        const children = [...node.childNodes].map(renderInline).join("");
        const tag = node.tagName.toLowerCase();
        if (tag === "br") return "<br>";
        return ["strong", "b", "em", "i"].includes(tag) ? `<${tag}>${children}</${tag}>` : children;
      };
      if (pillarTopics.length) {
        pillarsPanel.innerHTML = `
          <div class="section-heading compact-heading">
            <div><p class="eyebrow">From the handbook</p><h2>Pillars</h2></div>
          </div>
          <div class="home-pillar-grid">${pillarTopics.map((topic) => {
            const title = topic.querySelector("h4")?.textContent.trim() || "";
            const items = [...topic.querySelectorAll(":scope > ul > li")];
            return `<section class="home-pillar-card"><h3>${escapeHtml(title)}</h3><ul>${items.map((item) => `<li>${[...item.childNodes].map(renderInline).join("")}</li>`).join("")}</ul></section>`;
          }).join("")}</div>`;
      } else {
        pillarsPanel.innerHTML = '<p class="load-error">The handbook Pillars section is unavailable in the site data.</p>';
      }
    }
  }

  function renderSchedule() {
    const result = record();
    document.getElementById("schedule-record").textContent = `Overall ${result.wins}–${result.losses}${result.ties ? `–${result.ties}` : ""}${amsaStanding ? ` · League ${formatRecord(amsaStanding.league)}` : ""}`;
    const tbody = document.getElementById("schedule-rows");
    const filters = document.querySelectorAll("[data-schedule-filter]");
    const today = new Date();
    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const render = (filter) => {
      const games = data.schedule.filter((game) => filter === "all" ||
        (filter === "league" ? isLeagueGame(game) :
          filter === "results" ? !!game.result : !game.result && game.date >= todayIso));
      tbody.innerHTML = games.map((game) => {
        let resultClass = "result-pending";
        let resultText = "Scheduled";
        if (game.type === "Scrimmage") {
          resultClass = "result-scrimmage";
          resultText = "Scrimmage";
        } else if (game.result) {
          resultClass = game.result.startsWith("W") ? "result-win" : game.result.startsWith("L") ? "result-loss" : "result-draw";
          resultText = game.result;
        }
        const playoffBadge = isPlayoffGame(game) ? '<b class="playoff-badge">Playoffs</b>' : "";
        const forfeitBadge = game.forfeit ? '<b class="forfeit-badge">Forfeit</b>' : "";
        const veoRecording = veoRecordingMarkup(game);
        const gameWriteup = game.tgStoryUrl
          ? `<a class="game-writeup-link" href="${escapeHtml(game.tgStoryUrl)}" target="_blank" rel="noopener noreferrer">T&amp;G Game writeup <span aria-hidden="true">↗</span></a>`
          : "";
        return `<tr><td>${escapeHtml(displayDate(game.date, { weekday: "short", month: "short", day: "numeric" }))}</td><td>${escapeHtml(game.time)}</td><td class="opponent-cell"><strong>${escapeHtml(game.homeAway)} ${escapeHtml(game.opponent)}</strong>${opponentPowerRankingMarkup(game)}<span>${escapeHtml(game.type)}${isLeagueGame(game) ? ' <b class="league-badge">League</b>' : ""}${playoffBadge}</span>${veoRecording}</td><td>${escapeHtml(game.location)}${gameWriteup}</td><td><span class="result-pill ${resultClass}">${escapeHtml(resultText)}</span>${forfeitBadge}</td></tr>`;
      }).join("");
    };
    render("all");
    filters.forEach((button) => button.addEventListener("click", () => {
      filters.forEach((item) => item.classList.toggle("is-active", item === button));
      render(button.dataset.scheduleFilter);
    }));
  }

  function renderRoster() {
    const rows = document.getElementById("roster-rows");
    const head = document.getElementById("roster-head");
    const teamFilter = document.getElementById("roster-team");
    const seasonFilter = document.getElementById("roster-season");
    const search = document.getElementById("roster-search");
    const topScroll = document.getElementById("roster-top-scroll");
    const topScrollContent = document.getElementById("roster-top-scroll-content");
    const tableScroll = document.getElementById("roster-table-scroll");
    const stickyHead = document.getElementById("roster-sticky-head");
    const stickyTable = document.getElementById("roster-sticky-table");
    const stickyHeadRow = document.getElementById("roster-sticky-head-row");
    const siteHeader = document.querySelector(".site-header");
    const pageHero = document.querySelector(".page-hero");
    const expandedPlayers = new Set();
    const syncScroll = (source, target) => {
      if (target.scrollLeft !== source.scrollLeft) target.scrollLeft = source.scrollLeft;
    };
    const updateTopScrollbar = () => {
      topScrollContent.style.width = `${tableScroll.scrollWidth}px`;
      topScroll.hidden = tableScroll.scrollWidth <= tableScroll.clientWidth;
      if (topScroll.hidden) {
        topScroll.scrollLeft = 0;
        tableScroll.scrollLeft = 0;
      } else {
        topScroll.scrollLeft = tableScroll.scrollLeft;
      }
    };
    const updateStickyHeadPosition = () => {
      const sourceHead = head.getBoundingClientRect();
      const panel = tableScroll.getBoundingClientRect();
      const headerBottom = siteHeader?.getBoundingClientRect().bottom ?? 0;
      const heroBottom = pageHero?.getBoundingClientRect().bottom ?? 0;
      const stickyTop = Math.max(headerBottom, heroBottom);
      const visible = sourceHead.bottom <= stickyTop && panel.bottom > stickyTop + sourceHead.height;
      stickyHead.hidden = !visible;
      if (!visible) return;
      stickyHead.style.top = `${stickyTop}px`;
      stickyHead.style.left = `${panel.left}px`;
      stickyHead.style.width = `${tableScroll.clientWidth}px`;
      stickyTable.style.width = `${tableScroll.scrollWidth}px`;
      stickyTable.style.transform = `translateX(-${tableScroll.scrollLeft}px)`;
      const firstHeader = stickyHeadRow.querySelector("th");
      if (firstHeader) firstHeader.style.transform = `translateX(${tableScroll.scrollLeft}px)`;
    };
    const syncStickyHead = () => {
      stickyHeadRow.innerHTML = head.innerHTML;
      stickyHeadRow.querySelectorAll("button").forEach((button) => { button.tabIndex = -1; });
      stickyTable.querySelector("colgroup")?.remove();
      const colgroup = document.createElement("colgroup");
      head.querySelectorAll("th").forEach((header) => {
        const column = document.createElement("col");
        column.style.width = `${header.getBoundingClientRect().width}px`;
        colgroup.appendChild(column);
      });
      stickyTable.insertBefore(colgroup, stickyHeadRow);
      updateStickyHeadPosition();
    };
    topScroll.addEventListener("scroll", () => syncScroll(topScroll, tableScroll));
    tableScroll.addEventListener("scroll", () => {
      syncScroll(tableScroll, topScroll);
      updateStickyHeadPosition();
    });
    window.addEventListener("resize", updateTopScrollbar);
    window.addEventListener("resize", syncStickyHead);
    window.addEventListener("scroll", updateStickyHeadPosition, { passive: true });
    window.addEventListener("pageheroresize", updateStickyHeadPosition);
    seasons.forEach((season) => {
      const option = document.createElement("option");
      option.value = season;
      option.textContent = season;
      seasonFilter.appendChild(option);
    });
    [["varsity", "Varsity (includes swingers)"], ["jv", "JV (includes swingers)"], ["swingers", "Swingers only"]].forEach(([value, label]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      teamFilter.appendChild(option);
    });
    const matchesTeam = (player, team) => team === "all" ||
      (team === "varsity" && teamMemberships(player).includes("Varsity")) ||
      (team === "jv" && teamMemberships(player).includes("JV")) ||
      (team === "swingers" && isSwinger(player));
    const teamOrder = { Varsity: 0, "Swinger A": 1, "Swinger B": 2, JV: 3 };
    const numberText = (player) => jerseyTags(player).map((tag) => tag.replace(/^Varsity /, "V ")).join(" / ");
    const primaryNumber = (player) => {
      const value = Number.parseInt(varsityJersey(player) || knownJersey(player.jvJersey) || knownJersey(player.jersey), 10);
      return Number.isFinite(value) ? value : null;
    };
    const yearsVarsity = (player) => player.career && Number.isFinite(Number(player.career.varsitySeasons)) ? Number(player.career.varsitySeasons) : null;
    const statValue = (player, period, stat) => {
      const value = player[period]?.[stat];
      if (value === null || value === undefined || value === "") return null;
      const numericValue = Number(value);
      return Number.isFinite(numericValue) ? numericValue : null;
    };
    const statColumns = [
      { key: "seasonPoints", label: "Season Points", period: "seasonStats", stat: "points" },
      { key: "seasonGoals", label: "Season Goals", period: "seasonStats", stat: "goals" },
      { key: "seasonAssists", label: "Season Assists", period: "seasonStats", stat: "assists" },
      { key: "careerGoals", label: "Career Goals", period: "career", stat: "goals" },
      { key: "careerPoints", label: "Career Points", period: "career", stat: "points" },
      { key: "careerAssists", label: "Career Assists", period: "career", stat: "assists" }
    ].map((column) => ({
      ...column,
      defaultDir: "desc",
      value: (player) => statValue(player, column.period, column.stat)
    }));
    const columns = [
      { key: "name", label: "Name", defaultDir: "asc", value: (p) => p.name },
      { key: "season", label: "Season", defaultDir: "desc", value: (p) => p.season || "" },
      { key: "grade", label: "Grade", defaultDir: "desc", value: (p) => number(p.grade) },
      { key: "team", label: "Team", defaultDir: "asc", value: (p) => teamOrder[p.team] ?? 9 },
      { key: "position", label: "Position", defaultDir: "asc", value: (p) => p.position || "" },
      { key: "number", label: "Number", defaultDir: "asc", value: primaryNumber },
      { key: "years", label: "Years Varsity", defaultDir: "desc", value: yearsVarsity },
      { key: "gradYear", label: "Grad Year", defaultDir: "asc", value: (p) => number(p.gradYear) },
      ...statColumns
    ];
    const compare = (a, b) => {
      if (a === null && b === null) return 0;
      if (a === null) return 1;
      if (b === null) return -1;
      return typeof a === "string" ? a.localeCompare(b) : a - b;
    };
    let sort = { key: "name", dir: "asc" };
    const sortPlayers = (a, b) => {
      const column = columns.find((item) => item.key === sort.key);
      const left = column.value(a);
      const right = column.value(b);
      let result = compare(left, right);
      if (left !== null && right !== null && sort.dir === "desc") result = -result;
      return result || compare(teamOrder[a.team] ?? 9, teamOrder[b.team] ?? 9) ||
        compare(primaryNumber(a), primaryNumber(b)) || a.name.localeCompare(b.name);
    };
    const searchableText = (player) =>
      `${player.name} ${player.season} ${player.position || ""} ${teamLabel(player)} ${jerseyTags(player).join(" ")} ${player.gradYear || ""}`.toLowerCase();
    const renderPlayerRow = (player, options = {}) => {
      const years = yearsVarsity(player);
      const historyRow = Boolean(options.history);
      const statCells = statColumns.map((column) => {
        const value = historyRow && column.period === "career" ? null : column.value(player);
        return `<td class="roster-stat">${value === null ? "—" : escapeHtml(value)}</td>`;
      }).join("");
      const isCurrentSeasonRow = activePlayers.has(player.id) &&
        (player.season === currentSeason || player.season === "Career");
      const nameClass = isCurrentSeasonRow ? "is-current-season" : "is-historical-season";
      const name = `<a class="roster-player-link ${nameClass}" href="${playerHref(player)}">${escapeHtml(player.name)}</a>`;
      const teamName = isSwinger(player) ? "Varsity" : (player.team || "—");
      const teamDetail = isSwinger(player)
        ? '<span class="roster-subtext">Swinger</span>'
        : "";
      const expanded = Boolean(options.expanded);
      const seasonCount = Number(options.seasonCount || 0);
      const expandControl = options.expandable
        ? `<button class="season-expander" type="button" data-expand-player="${escapeHtml(player.id)}" aria-expanded="${expanded}" aria-label="${expanded ? "Hide" : "Show"} ${seasonCount} ${seasonCount === 1 ? "season" : "seasons"} for ${escapeHtml(player.name)}">${expanded ? "−" : "+"}</button>`
        : options.showExpander
          ? '<span class="roster-expand-spacer" aria-hidden="true"></span>'
          : "";
      const gradYear = Number(player.gradYear);
      const hasPastGradYear = player.gradYear !== null && player.gradYear !== undefined &&
        player.gradYear !== "" && Number.isFinite(gradYear) && gradYear < new Date().getFullYear();
      const grade = player.season === "Career" && hasPastGradYear
        ? "Grad"
        : player.grade ?? "—";
      return `<tr${historyRow ? ' class="roster-history-row"' : ""}><th scope="row">${expandControl}${name}${player.captain ? ' <span class="captain-badge" title="Captain">C</span>' : ""}</th><td>${escapeHtml(player.season || "—")}</td><td>${escapeHtml(grade)}</td><td>${escapeHtml(teamName)}${teamDetail}</td><td>${escapeHtml(player.position || "—")}</td><td>${escapeHtml(numberText(player) || "—")}</td><td>${years === null ? "—" : years}</td><td>${escapeHtml(player.gradYear || "—")}</td>${statCells}</tr>`;
    };
    const render = () => {
      const query = search.value.trim().toLowerCase();
      const team = teamFilter.value;
      const selectedSeason = seasonFilter.value;
      const visibleRows = [];
      let resultCount = 0;
      let countText = "";
      if (selectedSeason === "career") {
        const groups = new Map();
        allSeasonPlayers.forEach((player) => {
          if (!groups.has(player.id)) groups.set(player.id, []);
          groups.get(player.id).push(player);
        });
        const filteredGroups = [...groups.values()]
          .map((records) => records.sort((a, b) => b.season.localeCompare(a.season)))
          .filter((records) => records.some((player) =>
            matchesTeam(player, team) && (!query || searchableText(player).includes(query))))
          .map((records) => ({
            seasons: records,
            career: {
              ...records[0],
              season: "Career",
              seasonStats: null,
              career: records[0].career
            }
          }))
          .sort((a, b) => sortPlayers(a.career, b.career));
        expandedPlayers.forEach((id) => {
          if (!filteredGroups.some((group) => group.career.id === id)) expandedPlayers.delete(id);
        });
        filteredGroups.forEach((records) => {
          const { seasons: playerSeasons, career } = records;
          const expanded = expandedPlayers.has(career.id);
          visibleRows.push(renderPlayerRow(career, {
            expandable: playerSeasons.length > 0,
            expanded,
            seasonCount: playerSeasons.length,
            showExpander: true
          }));
          if (expanded) {
            playerSeasons.forEach((player) => visibleRows.push(renderPlayerRow(player, { history: true, showExpander: true })));
          }
        });
        resultCount = filteredGroups.length;
      } else {
        const filtered = allSeasonPlayers
          .filter((player) => player.season === selectedSeason &&
            matchesTeam(player, team) && (!query || searchableText(player).includes(query)))
          .sort(sortPlayers);
        filtered.forEach((player) => visibleRows.push(renderPlayerRow(player)));
        resultCount = filtered.length;
        countText = `${resultCount} of ${allSeasonPlayers.filter((player) => player.season === selectedSeason).length} players`;
      }
      const count = document.getElementById("roster-count");
      count.textContent = countText;
      count.hidden = selectedSeason === "career";
      head.innerHTML = `<tr>${columns.map((item) => sortHeader(item, sort, "left")).join("")}</tr>`;
      rows.innerHTML = resultCount ? visibleRows.join("") : `<tr><td class="empty-row" colspan="${columns.length}">No players match those filters.</td></tr>`;
      updateTopScrollbar();
      syncStickyHead();
    };
    const handleSort = (event) => {
      const button = event.target.closest("[data-sort]");
      if (!button) return;
      sort = nextSort(sort, columns.find((item) => item.key === button.dataset.sort));
      render();
      const targetHead = event.currentTarget === stickyHeadRow ? stickyHeadRow : head;
      targetHead.querySelector(`[data-sort="${sort.key}"]`)?.focus();
    };
    head.addEventListener("click", handleSort);
    stickyHeadRow.addEventListener("click", handleSort);
    rows.addEventListener("click", (event) => {
      const button = event.target.closest("[data-expand-player]");
      if (!button) return;
      const id = button.dataset.expandPlayer;
      if (expandedPlayers.has(id)) expandedPlayers.delete(id);
      else expandedPlayers.add(id);
      render();
      rows.querySelector(`[data-expand-player="${id}"]`)?.focus();
    });
    search.addEventListener("input", render);
    seasonFilter.addEventListener("change", render);
    teamFilter.addEventListener("change", render);
    render();
  }

  const formatGaa = (value) => {
    if (value === null || value === undefined || value === "") return value;
    const numericValue = Number(value);
    return Number.isFinite(numericValue) ? String(Number(numericValue.toFixed(3))) : value;
  };

  function statTiles(stats, career) {
    const playerFields = [
      ["Starts", stats.starts], ["Appearances", stats.appearances], ["Goals", stats.goals],
      ["Assists", stats.assists], ["Points", stats.points]
    ];
    const keeperFields = [
      ["Goalkeeper minutes", stats.goalkeeperMinutes],
      ["Saves", stats.saves], ["Goals against", stats.goalsAgainst], ["Goalkeeper games", stats.goalkeeperGames],
      ["GAA", stats.gaa]
    ];
    if (career) playerFields.unshift(["Varsity seasons", stats.varsitySeasons]);
    const renderGroup = (title, fields) => `
      <section class="profile-stat-group"><h3>${title}</h3>
        <div class="profile-stat-grid">${fields.map(([label, value]) => {
          const displayValue = label === "GAA" ? formatGaa(value) : value;
          return `<div class="profile-stat"><span>${escapeHtml(label)}</span><strong>${displayValue === null || displayValue === undefined || displayValue === "" ? "—" : escapeHtml(displayValue)}</strong></div>`;
        }).join("")}</div>
      </section>`;
    return `<div class="profile-stat-groups">${renderGroup("Player stats", playerFields)}${renderGroup("Keeper stats", keeperFields)}</div>`;
  }

  function renderPlayer() {
    const container = document.getElementById("player-profile");
    const id = new URLSearchParams(window.location.search).get("id");
    const records = allSeasonPlayers
      .filter((item) => item.id === id)
      .sort((a, b) => b.season.localeCompare(a.season));
    const latestRecord = records[0];
    const player = activePlayers.get(id) || latestRecord;
    if (!player || !latestRecord) {
      container.innerHTML = '<section class="panel empty-state"><h1>Player not found</h1><p>Choose a player from the active roster.</p><a class="button button-primary" href="roster.html">Back to roster</a></section>';
      return;
    }
    const isCurrentPlayer = activePlayers.has(id);
    const career = player.career || latestRecord.career;
    const seasonStats = latestRecord.seasonStats;
    const seasonLabel = latestRecord.season || currentSeason;
    document.title = `${player.name} | AMSA Girls Soccer`;
    const seasonNote = seasonStats
      ? isCurrentPlayer
        ? isSwinger(player)
          ? `Varsity season totals from the ${seasonLabel} statistics workbook. JV statistics were not available and are not included.`
          : `Season totals currently recorded in the ${seasonLabel} Varsity statistics workbook.`
        : `Season totals recorded for ${seasonLabel} in the multi-year statistics workbook. JV statistics are not inferred.`
      : `No season totals are available for ${seasonLabel}; unavailable statistics are not estimated.`;
    const seasonContent = seasonStats
      ? statTiles(seasonStats, false)
      : `<div class="missing-stats">${escapeHtml(seasonNote)}</div>`;
    const teamTags = [...teamMemberships(player), ...(isSwinger(player) ? [player.team] : [])];
    const tableValue = (value) => value === null || value === undefined || value === "" ? "—" : escapeHtml(value);
    const historyRows = records.map((record) => `
      <tr><th scope="row">${escapeHtml(record.season)}</th><td>${tableValue(record.grade)}</td><td>${escapeHtml(teamLabel(record) || "—")}</td>
        <td>${tableValue(record.seasonStats?.starts)}</td><td>${tableValue(record.seasonStats?.appearances)}</td>
        <td>${tableValue(record.seasonStats?.goals)}</td><td>${tableValue(record.seasonStats?.assists)}</td><td>${tableValue(record.seasonStats?.points)}</td>
        <td>${tableValue(record.seasonStats?.goalkeeperMinutes)}</td><td>${tableValue(record.seasonStats?.saves)}</td>
        <td>${tableValue(record.seasonStats?.goalsAgainst)}</td><td>${tableValue(record.seasonStats?.goalkeeperGames)}</td><td>${tableValue(formatGaa(record.seasonStats?.gaa))}</td></tr>
    `).join("");
    const cumulativeRow = career ? `
      <tfoot><tr><th scope="row">Career total</th><td>—</td><td>—</td>
        <td>${tableValue(career.starts)}</td><td>${tableValue(career.appearances)}</td>
        <td>${tableValue(career.goals)}</td><td>${tableValue(career.assists)}</td><td>${tableValue(career.points)}</td>
        <td>${tableValue(career.goalkeeperMinutes)}</td><td>${tableValue(career.saves)}</td>
        <td>${tableValue(career.goalsAgainst)}</td><td>${tableValue(career.goalkeeperGames)}</td><td>${tableValue(formatGaa(career.gaa))}</td></tr></tfoot>
    ` : "";
    container.innerHTML = `
      <section class="page-hero profile-hero" aria-labelledby="player-heading">
        <div class="page-hero-heading"><a class="hudzi-subsite-link" href="https://hudziunited.com/">A Hudzi United Subsite</a><h1 id="player-heading" class="page-hero-title">${escapeHtml(player.name)}</h1><p class="page-hero-refresh"></p></div>
        <nav class="breadcrumb profile-breadcrumb" aria-label="Breadcrumb"><a href="roster.html">Roster</a><span aria-hidden="true">/</span><span>Player profile</span></nav>
        <div class="profile-avatar" aria-hidden="true">${escapeHtml(initials(player))}</div>
        <div class="profile-copy"><div class="profile-meta">
          ${teamTags.map((tag) => `<span class="profile-tag">${escapeHtml(tag)}</span>`).join("")}<span class="profile-tag">Grade ${escapeHtml(player.grade ?? latestRecord.grade ?? "—")}</span>
          ${jerseyTags(player).map((tag) => `<span class="profile-tag">${escapeHtml(tag)}</span>`).join("")}
          ${player.position ? `<span class="profile-tag">${escapeHtml(player.position)}</span>` : ""}
          ${latestRecord.captain || player.captain ? '<span class="profile-tag">Captain</span>' : ""}
        </div></div>
        <img class="profile-crest" src="assets/brand/protect-the-nest-2026-27.png" alt="" aria-hidden="true">
      </section>
      <div class="profile-sections">
        <section class="panel profile-section"><p class="eyebrow">${isCurrentPlayer ? "Current season" : "Most recent season"}</p><h2>${escapeHtml(seasonLabel)} stats</h2><p>${escapeHtml(seasonNote)}</p>${seasonContent}</section>
        <section class="panel profile-section"><p class="eyebrow">Program history</p><h2>Career stats</h2><p>Cumulative totals from the multi-year player statistics workbook.</p>${career ? statTiles(career, true) : '<div class="missing-stats">No career totals were found in the available source workbook.</div>'}</section>
      </div>
      <section class="panel profile-section profile-season-history">
        <p class="eyebrow">Season breakdown</p><h2>Season-by-season stats</h2>
        <p>Season records are shown individually; the cumulative career row follows them.</p>
        <div class="profile-history-scroll" role="region" aria-label="Season-by-season player statistics" tabindex="0">
          <table class="data-table profile-history-table">
            <caption class="visually-hidden">${escapeHtml(player.name)} season-by-season statistics</caption>
            <thead>
              <tr class="profile-stat-group-row"><th class="season-details-heading" colspan="3" scope="colgroup">Season details</th><th class="player-stats-heading" colspan="5" scope="colgroup">Player stats</th><th class="keeper-stats-heading" colspan="5" scope="colgroup">Keeper stats</th></tr>
              <tr><th scope="col">Season</th><th scope="col">Grade</th><th scope="col">Team</th><th scope="col">Starts</th><th scope="col">Apps</th><th scope="col">Goals</th><th scope="col">Assists</th><th scope="col">Points</th><th scope="col">Keeper minutes</th><th scope="col">Saves</th><th scope="col">Goals against</th><th scope="col">Keeper games</th><th scope="col">GAA</th></tr>
            </thead>
            <tbody>${historyRows}</tbody>
            ${cumulativeRow}
          </table>
        </div>
      </section>
      <p class="data-note"><a href="roster.html">← Back to roster</a> · Statistics reflect the available source workbooks and may not include every team or match.</p>`;
  }

  function renderHandbook() {
    const content = document.getElementById("handbook-content");
    content.innerHTML = data.handbookHtml || "<p>The handbook content could not be loaded.</p>";
    const toc = document.getElementById("handbook-toc");
    const chapters = [...content.querySelectorAll(".handbook-chapter")];
    toc.innerHTML = chapters.map((chapter) => {
      const sections = [...chapter.querySelectorAll(".handbook-section")];
      return `<div class="toc-chapter"><a class="toc-chapter-link" href="#${chapter.id}">${escapeHtml(chapter.dataset.title)}</a>${sections.length ? `<div class="toc-sections">${sections.map((section) => `<a href="#${section.id}">${escapeHtml(section.dataset.title)}</a>`).join("")}</div>` : ""}</div>`;
    }).join("");

    const details = document.getElementById("handbook-toc-details");
    const compact = window.matchMedia("(max-width: 900px)");
    const syncDetails = () => { details.open = !compact.matches; };
    syncDetails();
    compact.addEventListener("change", syncDetails);
    toc.addEventListener("click", (event) => {
      if (event.target.closest("a") && compact.matches) details.open = false;
    });

    const links = new Map([...toc.querySelectorAll("a")].map((link) => [link.getAttribute("href").slice(1), link]));
    const targets = [...content.querySelectorAll(".handbook-chapter, .handbook-section")];
    let ticking = false;
    const updateActive = () => {
      ticking = false;
      const current = targets.filter((target) => target.getBoundingClientRect().top <= 140).pop() || targets[0];
      if (!current) return;
      const chapter = current.closest(".handbook-chapter");
      links.forEach((link) => link.classList.remove("is-active"));
      links.get(current.id)?.classList.add("is-active");
      if (chapter) links.get(chapter.id)?.classList.add("is-active");
    };
    window.addEventListener("scroll", () => {
      if (!ticking) window.requestAnimationFrame(updateActive);
      ticking = true;
    }, { passive: true });
    updateActive();
  }

  function renderResources() {
    const documents = [
      { key: "scholarshipHtml", id: "scholarship-details", title: "Scholarship details", toc: "scholarship-toc", content: "scholarship-content" }
    ];
    for (const item of documents) {
      const section = document.getElementById(item.id);
      const content = document.getElementById(item.content);
      content.innerHTML = data[item.key] || "<p>This document could not be loaded. Rebuild the program documents and try again.</p>";
      const toc = document.getElementById(item.toc);
      const chapters = [...content.querySelectorAll(".handbook-chapter")];
      toc.innerHTML = chapters.map((chapter) => {
        const sections = [...chapter.querySelectorAll(".handbook-section")];
        return `<div class="toc-chapter"><a class="toc-chapter-link" href="#${chapter.id}">${escapeHtml(chapter.dataset.title)}</a>${sections.length ? `<div class="toc-sections">${sections.map((section) => `<a href="#${section.id}">${escapeHtml(section.dataset.title)}</a>`).join("")}</div>` : ""}</div>`;
      }).join("");
      const links = [...toc.querySelectorAll("a")];
      toc.addEventListener("click", (event) => {
        const link = event.target.closest("a[href^='#']");
        if (!link) return;
        event.preventDefault();
        content.querySelector(`#${CSS.escape(link.getAttribute("href").slice(1))}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      const compact = window.matchMedia("(max-width: 900px)");
      const details = document.getElementById(`${item.id}-toc-details`);
      const syncDetails = () => { details.open = !compact.matches; };
      syncDetails();
      compact.addEventListener("change", syncDetails);
      const targets = [...content.querySelectorAll(".handbook-chapter, .handbook-section")];
      let ticking = false;
      const updateActive = () => {
        ticking = false;
        if (section.hidden) return;
        const current = targets.filter((target) => target.getBoundingClientRect().top <= 140).pop() || targets[0];
        if (!current) return;
        const chapter = current.closest(".handbook-chapter");
        links.forEach((link) => link.classList.remove("is-active"));
        toc.querySelector(`a[href="#${CSS.escape(current.id)}"]`)?.classList.add("is-active");
        if (chapter) toc.querySelector(`a[href="#${CSS.escape(chapter.id)}"]`)?.classList.add("is-active");
      };
      window.addEventListener("scroll", () => {
        if (!ticking) window.requestAnimationFrame(updateActive);
        ticking = true;
      }, { passive: true });
      updateActive();
    }
    const buttons = [...document.querySelectorAll("[data-resource-tab]")];
    const resourceSections = [...document.querySelectorAll(".resource-document")];
    const flyerPdfLink = document.getElementById("program-flyer-pdf-link");
    const flyerPdfViewer = document.getElementById("program-flyer-pdf-viewer");
    const selectResource = (id) => {
      buttons.forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.resourceTab === id));
      });
      resourceSections.forEach((section) => {
        section.hidden = section.id !== id;
      });
      flyerPdfLink.href = withPdfPageWidth(flyerPdfLink.href);
      if (id === "program-flyer" && flyerPdfViewer.dataset.loaded !== "true") {
        flyerPdfViewer.src = flyerPdfLink.href;
        flyerPdfViewer.dataset.loaded = "true";
      }
      window.dispatchEvent(new Event("scroll"));
    };
    buttons.forEach((button) => {
      button.addEventListener("click", () => selectResource(button.dataset.resourceTab));
    });
    selectResource(buttons.find((button) => button.getAttribute("aria-pressed") === "true")?.dataset.resourceTab || documents[0].id);
  }

  function rankingUrl(division) {
    return withPdfPageWidth(`https://www.miaa.net/sites/default/files/2026-11/power-rankings-fall-2026-girls-soccer-division-${division}-final.pdf`);
  }

  function renderMiaaRankings(division) {
    const container = document.getElementById("ranking-html-document");
    const rows = data.rankingsByDivision && data.rankingsByDivision[String(division)];
    if (!Array.isArray(rows) || rows.length === 0) {
      container.innerHTML = `<p class="load-error">Rankings for Division ${escapeHtml(division)} are unavailable in the site data. Refresh the site data to load this division.</p>`;
      return;
    }
    const updated = data.ranking.updated
      ? displayDate(data.ranking.updated, { year: "numeric", month: "long", day: "numeric" })
      : "date unavailable";
    const rankingRows = rows.map((row) => `
      <tr class="${row.school === data.ranking.school ? "is-amsa" : ""}">
        <td class="ranking-rank">${escapeHtml(row.rank)}</td>
        <th scope="row">${escapeHtml(row.school)}</th>
        <td>${escapeHtml(row.wins)}</td><td>${escapeHtml(row.losses)}</td><td>${escapeHtml(row.ties)}</td>
        <td>${number(row.averageMargin).toFixed(4)}</td><td>${number(row.opponentRating).toFixed(4)}</td><td>${number(row.rating).toFixed(4)}</td>
      </tr>
    `).join("");
    container.innerHTML = `
      <div class="ranking-sheet-heading">
        <p class="eyebrow">2026 Division ${escapeHtml(division)} · Girls Soccer</p>
        <h3>Power Rankings</h3>
        <p>Ranking snapshot updated ${escapeHtml(updated)}</p>
      </div>
      <div class="ranking-definitions">
        <p><strong>AVG. MARGIN</strong> — Average margin of victory, capped at ±3 goals for any one game.</p>
        <p><strong>OPP. RATING</strong> — Average of a team's opponents' overall ratings.</p>
        <p><strong>RATING</strong> — Team's overall rating: average margin plus opponent rating.</p>
        <p><strong>FORFEIT ADJ.</strong> — A team's rating adjusted for forfeits; use the adjusted rating when calculating opponents' strength of schedule.</p>
      </div>
      <p class="ranking-qualifier">Top 32 power-rated teams qualify for the tournament, regardless of record.</p>
      <div class="table-scroll ranking-table-scroll" role="region" aria-label="Division ${escapeHtml(division)} MIAA power rankings" tabindex="0">
        <table class="data-table ranking-table">
          <caption class="visually-hidden">Division ${escapeHtml(division)} girls soccer power rankings</caption>
          <thead><tr><th scope="col">Rank</th><th scope="col">School</th><th scope="col">W</th><th scope="col">L</th><th scope="col">T</th><th scope="col">Avg. Margin</th><th scope="col">Opp. Rating</th><th scope="col">Rating</th></tr></thead>
          <tbody>${rankingRows}</tbody>
        </table>
      </div>`;
  }

  function renderHistoricRankings() {
    const body = document.getElementById("historic-ranking-rows");
    const note = document.getElementById("historic-ranking-note");
    const division = Number(data.ranking.division);
    const divisionRows = data.rankingsByDivision && data.rankingsByDivision[String(division)];
    const currentRow = Array.isArray(divisionRows)
      ? divisionRows.find((row) => row.school === data.ranking.school)
      : null;
    const startYear = Number(String(data.ranking.updated).slice(0, 4));
    if (!currentRow || !Number.isInteger(startYear) || !Array.isArray(data.historicRankings) || data.historicRankings.length === 0) {
      body.innerHTML = '<tr><td class="empty-row" colspan="7">Historic power-ranking data is unavailable.</td></tr>';
      note.textContent = "";
      return;
    }

    const rows = [{
      season: `${startYear}-${String(startYear + 1).slice(-2)}`,
      division,
      rank: currentRow.rank,
      wins: currentRow.wins,
      losses: currentRow.losses,
      ties: currentRow.ties,
      scoreDiff: currentRow.averageMargin,
      opponentRating: currentRow.opponentRating,
      finalRating: currentRow.rating,
      isCurrent: true
    }, ...data.historicRankings];
    body.innerHTML = rows.map((row) => `
      <tr class="${row.isCurrent ? "is-current-season" : ""}">
        <th scope="row">${escapeHtml(row.season)}</th>
        <td>Div ${escapeHtml(row.division)}</td>
        <td>${escapeHtml(row.rank)}</td>
        <td>${escapeHtml(`${row.wins}-${row.losses}-${row.ties}`)}</td>
        <td>${number(row.scoreDiff).toFixed(4)}</td>
        <td>${number(row.opponentRating).toFixed(4)}</td>
        <td>${number(row.finalRating).toFixed(4)}</td>
      </tr>
    `).join("");
    const updated = displayDate(data.ranking.updated, { year: "numeric", month: "long", day: "numeric" });
    note.textContent = `The ${rows[0].season} row is the current MIAA snapshot as of ${updated}; earlier rows are final season rankings. “Score Diff” uses the MIAA Avg. Margin/Our Value field, “Opp Rank” uses Opp. Rating, and “Final Rating” uses Rating.`;
  }

  function renderRankings() {
    const summary = document.getElementById("ranking-summary");
    summary.innerHTML = `<div><p class="eyebrow">MIAA power ranking</p><strong>${escapeHtml(data.ranking.school)} · Division ${data.ranking.division}</strong></div><div class="ranking-summary-meta"><span class="ranking-summary-value">rank ${escapeHtml(data.ranking.rank)} - ${escapeHtml(data.ranking.record)} record - ${number(data.ranking.rating).toFixed(4)} rating</span><span class="ranking-summary-date">* as of ${escapeHtml(data.ranking.updated)}</span></div>`;
    const standingsPanel = document.getElementById("league-standings");
    if (standingsPanel && standings) {
      standingsPanel.innerHTML = `<div class="document-toolbar"><div><p class="eyebrow">${escapeHtml(standings.source)} standings</p><h2>Division ${escapeHtml(standings.group)} · AMSA ${escapeHtml(leagueRecordText())}</h2></div><a class="button button-secondary" href="${escapeHtml(standings.url)}" target="_blank" rel="noopener noreferrer">Open T&amp;G standings <span aria-hidden="true">↗</span></a></div>${renderStandingsTable(true)}<p class="data-note">Snapshot from the Telegram &amp; Gazette standings page, ${escapeHtml(displayDate(standings.updated, { year: "numeric", month: "short", day: "numeric" }))}. Open T&amp;G for current standings.</p>`;
    }
    const liveSelect = document.getElementById("live-division");
    const liveOpen = document.getElementById("live-ranking-open");
    const liveTitle = document.getElementById("live-ranking-title");
    const divisionFourOpen = document.getElementById("division-four-ranking-open");
    const viewSelect = document.getElementById("ranking-view");
    const viewPanels = [...document.querySelectorAll("[data-ranking-view-panel]")];
    const currentControls = [...document.querySelectorAll("[data-ranking-current-control]")];
    if (divisionFourOpen) divisionFourOpen.href = rankingUrl(4);
    const setView = () => {
      const selectedView = viewSelect.value;
      viewPanels.forEach((panel) => { panel.hidden = panel.dataset.rankingViewPanel !== selectedView; });
      currentControls.forEach((control) => { control.hidden = selectedView !== "current"; });
    };
    viewSelect.addEventListener("change", setView);
    setView();
    renderHistoricRankings();
    const setLive = () => {
      const division = liveSelect.value;
      const url = rankingUrl(division);
      liveOpen.href = url;
      liveTitle.textContent = `Division ${division} · Rankings`;
      renderMiaaRankings(division);
    };
    liveSelect.addEventListener("change", setLive);
    setLive();
  }

  function renderPrintables() {
    const buttons = [...document.querySelectorAll("[data-pdf]")];
    const frame = document.getElementById("printable-frame");
    const open = document.getElementById("printable-open");
    const title = document.getElementById("printable-title");
    const setPdf = (button) => {
      buttons.forEach((item) => item.classList.toggle("is-selected", item === button));
      const url = withPdfPageWidth(`/26-27/PDFs/${encodeURIComponent(button.dataset.pdf)}`);
      frame.src = url;
      open.href = url;
      title.textContent = button.textContent.trim();
    };
    buttons.forEach((button) => button.addEventListener("click", () => setPdf(button)));
    if (buttons.length) setPdf(buttons[0]);
  }

  const renderers = {
    home: renderHome,
    schedule: renderSchedule,
    roster: renderRoster,
    player: renderPlayer,
    handbook: renderHandbook,
    resources: renderResources,
    rankings: renderRankings,
    printables: renderPrintables
  };
  if (renderers[page]) renderers[page]();
  const pageHero = document.querySelector(".page-hero");
  if (pageHero) {
    const refreshLabel = pageHero.querySelector(".page-hero-refresh");
    if (refreshLabel) {
      refreshLabel.textContent = `Website refreshed ${displayDate(data.scheduleUpdated, { year: "numeric", month: "short", day: "numeric" })}`;
    }
    const compactTitle = document.createElement("span");
    compactTitle.className = "page-hero-condensed-title";
    compactTitle.setAttribute("aria-hidden", "true");
    compactTitle.textContent = pageHero.querySelector("h1")?.textContent.trim() || "AMSA Girls Soccer";
    pageHero.append(compactTitle);
    const updateHeroSize = () => {
      const condensed = window.scrollY > 24;
      if (pageHero.classList.contains("is-condensed") === condensed) return;
      pageHero.classList.toggle("is-condensed", condensed);
      if (condensed) {
        document.documentElement.style.setProperty("--site-content-offset", "calc(var(--site-header-offset) + 72px)");
      } else {
        document.documentElement.style.removeProperty("--site-content-offset");
      }
      window.dispatchEvent(new Event("pageheroresize"));
    };
    window.addEventListener("scroll", updateHeroSize, { passive: true });
    window.addEventListener("resize", updateHeroSize);
    updateHeroSize();
  }
  if (page === "home" && pageHero?.classList.contains("home-hero")) {
    const repeatHeader = document.querySelector(".home-pdf-page-two-header");
    if (repeatHeader) {
      const repeatedHero = pageHero.cloneNode(true);
      repeatedHero.removeAttribute("aria-labelledby");
      repeatedHero.setAttribute("aria-label", "Season snapshot");
      repeatedHero.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
      repeatedHero.querySelectorAll("[aria-live]").forEach((element) => element.removeAttribute("aria-live"));
      repeatHeader.append(repeatedHero);
    }
  }
})();
