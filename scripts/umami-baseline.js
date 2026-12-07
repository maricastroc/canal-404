(async () => {
  const WEBSITE = "e07f71bf-c446-42e5-ad9c-a07f97db59ee";
  const API = "/analytics/us/api";
  const FROM = "2026-11-15";
  const CUTOVER = "2026-12-07";
  const TIME_ZONE = "America/Fortaleza";
  const OWNER_DEVICES = [
    { os: "Mac OS", screen: "1440x932", language: "en-US" },
    { os: "Mac OS", screen: "1440x900", language: "en-GB" },
    { os: "iOS", screen: "393x852", language: "en-GB" },
  ];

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

  const events = (await paged("events", startAt, endAt, 1000)).filter((e) => Date.parse(e.createdAt) < endAt);
  const sessions = new Map((await paged("sessions", startAt, endAt, 500)).map((s) => [s.id, s]));

  const isOwner = (s) => OWNER_DEVICES.some((d) => s.os === d.os && s.screen === d.screen && s.language === d.language);
  const profileOf = (s) => [s.city, s.device, s.os, s.browser, s.screen, s.language].join("|");
  const gameOf = (path) => /^\/(?:en\/)?play\/([a-z-]+)/.exec(path ?? "")?.[1] ?? null;

  const days = {};
  const dayRow = (day) => (days[day] ??= { visitors: new Set(), players: new Set(), new_visitors: 0, new_players: 0, starts: {}, finishes: {}, new_game_players: {} });
  const seen = new Set();
  const played = new Set();
  const playedGame = new Set();
  let ownerEvents = 0;
  let unmatched = 0;

  for (const event of events.sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1))) {
    const session = sessions.get(event.sessionId);
    if (!session) {
      unmatched += 1;
      continue;
    }
    if (isOwner(session)) {
      ownerEvents += 1;
      continue;
    }
    const profile = profileOf(session);
    const row = dayRow(dayOf(event.createdAt));
    row.visitors.add(profile);
    if (!seen.has(profile)) {
      seen.add(profile);
      row.new_visitors += 1;
    }
    const game = gameOf(event.urlPath);
    if (!game) continue;
    if (event.eventName === "game_start") {
      row.players.add(profile);
      row.starts[game] = (row.starts[game] ?? 0) + 1;
      if (!played.has(profile)) {
        played.add(profile);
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

  const out = {
    source: "umami",
    from: FROM,
    cutover: CUTOVER,
    generatedAt: new Date().toISOString(),
    excluded: { ownerEvents, unmatched },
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
