(async () => {
  const WEBSITE = "e07f71bf-c446-42e5-ad9c-a07f97db59ee";
  const API = "/analytics/us/api";
  const FROM = "2026-11-15";
  const CUTOVER = "2026-12-07";
  const TIME_ZONE = "America/Fortaleza";
  const OWNER_DEVICES = [
    { os: "Mac OS", browser: "chrome", screen: "1440x932", language: "en-US" },
    { os: "Mac OS", browser: "chrome", screen: "1440x900", language: "en-GB" },
    { os: "iOS", screen: "393x852", language: "en-GB" },
  ];
  const SIMULTANEOUS_MS = 60_000;

  const token = JSON.parse(localStorage.getItem("umami.auth"));
  const get = async (path) => {
    const response = await fetch(API + path, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return response.json();
  };
  const paged = async (kind, startAt, endAt, size) => {
    const rows = [];
    for (let page = 1; ; page += 1) {
      const result = await get(`/websites/${WEBSITE}/${kind}?startAt=${startAt}&endAt=${endAt}&page=${page}&pageSize=${size}`);
      rows.push(...result.data);
      if (rows.length >= result.count || !result.data.length) return rows;
    }
  };

  const midnight = (day) => Date.parse(`${day}T00:00:00-03:00`);
  const dayOf = (at) => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(at));
  const startAt = midnight(FROM);
  const endAt = midnight(CUTOVER);

  const events = (await paged("events", startAt, endAt, 1000))
    .filter((e) => Date.parse(e.createdAt) < endAt)
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
  const sessions = new Map((await paged("sessions", startAt, endAt, 500)).map((s) => [s.id, s]));

  const ownerRule = (s) => OWNER_DEVICES.findIndex((rule) => Object.entries(rule).every(([key, value]) => s[key] === value));
  const profileOf = (s) => [s.city, s.device, s.os, s.browser, s.screen, s.language].join("|");
  const gameOf = (path) => /^\/(?:en\/)?play\/([a-z-]+)/.exec(path ?? "")?.[1] ?? null;
  const isStart = (e) => e.eventName === "game_start";

  const stage = () => ({ visitors: new Set(), players: new Set(), starts: 0 });
  const raw = stage();
  const kept = stage();
  const grouped = stage();
  const ownerRules = OWNER_DEVICES.map(() => ({ sessions: new Set(), starts: 0 }));
  const spans = new Map();
  let unmatched = 0;

  const days = {};
  const dayRow = (day) => (days[day] ??= { visitors: new Set(), players: new Set(), new_visitors: 0, new_players: 0, starts: {}, finishes: {}, new_game_players: {} });
  const playedGame = new Set();

  for (const event of events) {
    const session = sessions.get(event.sessionId);
    if (!session) {
      unmatched += 1;
      continue;
    }
    const start = isStart(event) && gameOf(event.urlPath) !== null;
    raw.visitors.add(event.sessionId);
    if (start) {
      raw.players.add(event.sessionId);
      raw.starts += 1;
    }
    const rule = ownerRule(session);
    if (rule >= 0) {
      ownerRules[rule].sessions.add(event.sessionId);
      if (start) ownerRules[rule].starts += 1;
      continue;
    }
    kept.visitors.add(event.sessionId);
    if (start) {
      kept.players.add(event.sessionId);
      kept.starts += 1;
    }
    const at = Date.parse(event.createdAt);
    const span = spans.get(event.sessionId) ?? { profile: profileOf(session), from: at, to: at, start: false };
    span.to = at;
    span.start ||= start;
    spans.set(event.sessionId, span);

    const profile = profileOf(session);
    const row = dayRow(dayOf(event.createdAt));
    row.visitors.add(profile);
    if (!grouped.visitors.has(profile)) {
      grouped.visitors.add(profile);
      row.new_visitors += 1;
    }
    const game = gameOf(event.urlPath);
    if (!game) continue;
    if (isStart(event)) {
      row.players.add(profile);
      row.starts[game] = (row.starts[game] ?? 0) + 1;
      grouped.starts += 1;
      if (!grouped.players.has(profile)) {
        grouped.players.add(profile);
        row.new_players += 1;
      }
      if (!playedGame.has(`${profile}|${game}`)) {
        playedGame.add(`${profile}|${game}`);
        row.new_game_players[game] = (row.new_game_players[game] ?? 0) + 1;
      }
    } else if (event.eventName === "game_finish") {
      row.finishes[game] = (row.finishes[game] ?? 0) + 1;
    }
  }

  const byProfile = new Map();
  for (const span of spans.values()) byProfile.set(span.profile, [...(byProfile.get(span.profile) ?? []), span]);
  let simultaneous = 0;
  let later = 0;
  let laterPlayers = 0;
  for (const list of byProfile.values()) {
    list.sort((a, b) => a.from - b.from);
    let reach = list[0].to;
    let playerSeen = list[0].start;
    for (const span of list.slice(1)) {
      if (span.from <= reach + SIMULTANEOUS_MS) simultaneous += 1;
      else {
        later += 1;
        if (span.start && playerSeen) laterPlayers += 1;
      }
      reach = Math.max(reach, span.to);
      playerSeen ||= span.start;
    }
  }

  const count = (s) => ({ visitors: s.visitors.size, players: s.players.size, starts: s.starts });
  const out = {
    source: "umami",
    from: FROM,
    cutover: CUTOVER,
    generatedAt: new Date().toISOString(),
    funnel: {
      raw: count(raw),
      withoutOwner: count(kept),
      grouped: count(grouped),
      ownerRules: ownerRules.map((rule, index) => ({ rule: OWNER_DEVICES[index], matched: rule.sessions.size, starts: rule.starts })),
      merges: { simultaneous, later, laterPlayers },
      unmatched,
    },
    days: Object.fromEntries(
      Object.entries(days)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([day, row]) => [
          day,
          {
            daily_visitors: row.visitors.size,
            new_visitors: row.new_visitors,
            daily_players: row.players.size,
            new_players: row.new_players,
            new_game_players: row.new_game_players,
            starts: row.starts,
            finishes: row.finishes,
          },
        ]),
    ),
  };
  const text = JSON.stringify(out, null, 2);
  console.log(text);
  return text;
})();
