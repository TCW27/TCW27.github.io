// Meet the Dukes search engine.
// Ranks organizations by relevance, tolerates typos, understands common
// nicknames ("frat", "premed", "AKPsi") and suggests corrections.

const MTDSearch = (() => {
  "use strict";

  const norm = (s) => String(s || "")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/&/g, " and ").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const tokens = (s) => norm(s).split(" ").filter(Boolean);

  // Words that are too common to require on their own.
  const WEAK = new Set(["the", "of", "and", "a", "an", "at", "for", "in", "to", "on", "jmu", "club", "clubs",
    "student", "students", "organization", "organizations", "org", "orgs", "society", "association", "group", "groups", "james", "madison", "university"]);

  // Plural and nickname handling: query word -> extra words that should also match.
  const SYN = {
    frat: ["fraternity"], frats: ["fraternity"], fraternities: ["fraternity"], sororities: ["sorority"],
    greek: ["fraternity", "sorority", "greek"], greeklife: ["fraternity", "sorority"],
    rush: ["recruitment", "greek", "fraternity", "sorority"], ifc: ["interfraternity"], panhel: ["panhellenic"], panhellenic: ["panhellenic"],
    icgc: ["intercultural", "inter", "cultural", "greek"], nphc: ["intercultural"],
    premed: ["medicine", "medical", "premedical"], med: ["medicine", "medical", "premed"], doctor: ["medicine", "medical", "physician"],
    prelaw: ["law", "legal"], lawyer: ["law", "legal"], law: ["law", "legal"],
    nursing: ["nursing", "nurse"], dental: ["dental", "dentistry"], pt: ["physical", "therapy"], pharmacy: ["pharmacy", "pharmacist"],
    cs: ["computer", "programming", "coding", "software"], coding: ["coding", "programming", "computer", "software"],
    code: ["coding", "programming"], programming: ["programming", "coding", "computer"], tech: ["technology", "tech"],
    ai: ["artificial", "intelligence"], cyber: ["cyber", "security"], cybersecurity: ["cyber", "security"],
    biz: ["business"], cob: ["business"], business: ["business"], finance: ["finance", "financial", "investment", "investing"],
    investing: ["investment", "investing", "finance"], stocks: ["investment", "finance"], accounting: ["accounting", "accountancy"],
    marketing: ["marketing"], consulting: ["consulting", "consultants"], entrepreneur: ["entrepreneurship", "entrepreneurs", "startup"],
    startup: ["startup", "entrepreneurship"], career: ["career", "careers", "professional"], networking: ["networking", "network"],
    sport: ["sports", "athletic"], sports: ["sports", "athletic", "club"], athletics: ["sports", "athletic"],
    intramural: ["intramural"], intramurals: ["intramural"], im: ["intramural"],
    soccer: ["soccer"], football: ["football"], basketball: ["basketball"], volleyball: ["volleyball"], lacrosse: ["lacrosse"],
    workout: ["fitness", "training"], gym: ["fitness", "training"], fitness: ["fitness", "wellness"],
    music: ["music", "band", "choir", "cappella", "orchestra", "musical"], singing: ["sing", "singing", "choir", "cappella", "vocal", "voices"],
    sing: ["sing", "singing", "choir", "cappella", "vocal"], acappella: ["cappella"], band: ["band", "music"],
    dance: ["dance", "dancing"], dancing: ["dance"], theater: ["theatre", "theater"], theatre: ["theatre", "theater"],
    acting: ["theatre", "theater", "acting", "improv"], comedy: ["improv", "comedy"], art: ["art", "arts", "artists"],
    film: ["film", "cinema", "movie", "movies"], movies: ["film", "cinema", "movie"], photography: ["photography", "photo"],
    writing: ["writing", "writers", "poetry", "creative"], poetry: ["poetry", "poets", "writing"], books: ["book", "reading", "literary"],
    reading: ["reading", "book", "books"], media: ["media", "broadcasting", "radio", "news"], radio: ["radio", "broadcasting"],
    volunteer: ["service", "volunteers", "volunteering"], volunteering: ["service", "volunteer"],
    service: ["service", "volunteer"], charity: ["philanthropy", "fundraising", "charity"],
    christian: ["christian", "christ", "church", "bible", "ministry", "faith"], church: ["church", "ministry", "christian"],
    religion: ["faith", "religious", "ministry", "spiritual"], religious: ["faith", "religious", "ministry"],
    jewish: ["jewish", "hillel", "chabad"], muslim: ["muslim", "islamic"], catholic: ["catholic"], faith: ["faith", "ministry", "spiritual"],
    lgbt: ["lgbtq", "queer", "pride"], lgbtq: ["lgbtq", "queer", "pride"], gay: ["lgbtq", "queer", "pride"],
    gaming: ["game", "games", "gaming", "esports"], games: ["game", "games", "gaming"], videogames: ["game", "gaming", "esports"],
    esports: ["esports", "gaming"], anime: ["anime", "manga"],
    outdoors: ["outdoor", "outdoors", "hiking", "climbing"], hiking: ["hiking", "outdoor"], camping: ["camping", "outdoor"],
    environment: ["environmental", "environment", "sustainability"], sustainability: ["sustainability", "environmental"],
    politics: ["political", "politics", "policy"], political: ["political", "politics"], debate: ["debate"],
    health: ["health", "wellness"], mental: ["mental", "wellness"], wellness: ["wellness", "health"],
    engineering: ["engineering", "engineers", "engineer"], engineer: ["engineering", "engineers"], science: ["science", "sciences"],
    math: ["math", "mathematics", "mathematical"], stem: ["science", "technology", "engineering", "math", "stem"],
    women: ["women", "woman", "womens"], black: ["black", "african"], african: ["african", "black"],
    latino: ["latin", "latino", "latina", "latinx", "hispanic"], latina: ["latin", "latino", "latina", "latinx", "hispanic"],
    latinx: ["latin", "latino", "latina", "latinx", "hispanic"], hispanic: ["hispanic", "latino", "latinx"],
    asian: ["asian"], international: ["international", "global"], culture: ["cultural", "culture"], cultural: ["cultural", "culture"],
    honor: ["honor", "honors"], honors: ["honor", "honors"], mentor: ["mentor", "mentoring", "mentors"], mentoring: ["mentor", "mentoring"],
    teaching: ["education", "teachers", "educators"], education: ["education", "educators", "teachers"],
    military: ["military", "rotc", "veterans"], veterans: ["veterans", "military"],
  };

  // Hand-made aliases for organizations students call by a nickname.
  const ALIASES = {
    "sigma-phi-epsilon": ["sigep", "sig ep"], "pi-kappa-alpha": ["pike"], "delta-delta-delta": ["tri delta", "tridelt", "ddd"],
    "sigma-sigma-sigma": ["tri sigma", "trisig", "sss"], "kappa-alpha-theta": ["theta"], "alpha-phi": ["aphi", "a phi"],
    "phi-kappa-psi-fraternity": ["phi psi"], "alpha-delta-pi": ["adpi"], "alpha-kappa-psi": ["akpsi"],
    "zeta-tau-alpha": ["zeta", "zta"], "phi-mu": ["phimu"], "gamma-phi-beta": ["gphib", "gamma phi"],
    "college-mentors-for-kids": ["cmk"], "wisp": ["wisp"], "latinx-student-alliance": ["lsa"],
  };
  const GREEK = { alpha: "a", beta: "b", gamma: "g", delta: "d", epsilon: "e", zeta: "z", eta: "h", theta: "t", iota: "i",
    kappa: "k", lambda: "l", mu: "mu", nu: "nu", xi: "xi", omicron: "o", pi: "pi", rho: "r", sigma: "s", tau: "t",
    upsilon: "u", phi: "phi", chi: "chi", psi: "psi", omega: "o" };

  const acronyms = (name) => {
    const out = new Set();
    const words = tokens(name);
    const strong = words.filter((w) => !["the", "of", "and", "at", "for", "in", "a", "an"].includes(w));
    if (strong.length >= 2) out.add(strong.map((w) => w[0]).join(""));
    const greekRun = words.filter((w) => GREEK[w]);
    if (greekRun.length >= 2) {
      out.add(greekRun.map((w) => GREEK[w]).join(""));
      out.add(greekRun.map((w) => w[0]).join(""));
    }
    for (let i = 0; i + 1 < words.length; i++) out.add(words[i] + words[i + 1]); // "pre med" -> "premed"
    (String(name).match(/\(([^)]+)\)/g) || []).forEach((m) => tokens(m).forEach((t) => out.add(t)));
    (String(name).match(/\b[A-Z][A-Z.&]{1,}[A-Z]\b/g) || []).forEach((m) => out.add(norm(m).replace(/ /g, "")));
    return [...out].filter((a) => a.length >= 2);
  };

  const FIELDS = [
    ["name", 10], ["alias", 10], ["category", 5], ["college", 4], ["interests", 4], ["about", 2.5], ["mission", 2], ["dayToDay", 1.2], ["other", 1],
  ];

  function buildIndex(orgs) {
    const vocab = new Map(); // token -> count
    const docs = orgs.map((o) => {
      const f = {
        name: tokens(o.name),
        alias: [...acronyms(o.name), ...(ALIASES[o.id] || []).flatMap(tokens), ...(ALIASES[o.id] || []).map((a) => norm(a).replace(/ /g, ""))],
        category: tokens([o.category, o.council].join(" ")),
        college: tokens((o.colleges || []).map((c) => c + " " + ((COLLEGES.find((x) => x.name === c) || {}).code || "")).join(" ")),
        interests: tokens((o.interests || []).join(" ")),
        about: tokens(o.about),
        mission: tokens(o.mission),
        dayToDay: tokens(o.dayToDay),
        other: tokens([o.requirements, o.recruitmentInfo, o.timeCommitment, o.contact && o.contact.name, (o.officers || []).join(" "), o.advisor && o.advisor.name, o.philanthropy, o.chapter].join(" ")),
      };
      const sets = {};
      for (const [k] of FIELDS) {
        sets[k] = new Set(f[k]);
        f[k].forEach((t) => vocab.set(t, (vocab.get(t) || 0) + 1));
      }
      return { org: o, sets, nameNorm: norm(o.name) };
    });
    const nameVocab = new Set(docs.flatMap((d) => [...d.sets.name, ...d.sets.alias]));
    return { docs, vocab: [...vocab.keys()], nameVocab: [...nameVocab] };
  }

  // Edit distance (a swap of two neighbouring letters counts as one typo), with an early exit past max.
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const rows = [Array.from({ length: b.length + 1 }, (_, i) => i)];
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let best = i;
      for (let j = 1; j <= b.length; j++) {
        let v = Math.min(rows[i - 1][j] + 1, cur[j - 1] + 1, rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, rows[i - 2][j - 2] + 1);
        cur[j] = v;
        if (v < best) best = v;
      }
      if (best > max) return max + 1;
      rows.push(cur);
    }
    return rows[a.length][b.length];
  }

  const typoBudget = (w) => (w.length >= 8 ? 2 : w.length >= 5 ? 1 : 0);

  // For one query word, which index tokens match it and how well (0..1).
  // `syn` marks matches that came only from a synonym; those count in names,
  // categories and interests but not in long descriptions.
  function matchesFor(word, vocab) {
    const syns = new Set(SYN[word] || []);
    syns.delete(word);
    if (word.endsWith("s") && word.length > 3) syns.add(word.slice(0, -1));
    const hits = new Map();
    const add = (t, s, syn) => { const cur = hits.get(t); if (!cur || cur.s < s) hits.set(t, { s, syn }); };
    for (const t of vocab) {
      if (t === word) add(t, 1, false);
      else if (word.length >= 2 && t.startsWith(word)) add(t, 0.8, false);
      for (const a of syns) {
        if (t === a) add(t, 0.9, true);
        else if (a.length >= 5 && t.startsWith(a)) add(t, 0.7, true);
      }
    }
    // Only treat the word as a typo when nothing matched it as typed.
    if (!hits.size) {
      const k = typoBudget(word);
      if (k) for (const t of vocab) {
        if (t.length < 3) continue;
        const d = lev(word, t, k);
        if (d <= k) add(t, 0.6 - d * 0.05, false);
        else if (word.length >= 5 && t.length > word.length && lev(word, t.slice(0, word.length), 1) <= 1) add(t, 0.45, false);
      }
    }
    return hits;
  }

  function search(index, query) {
    const qn = norm(query);
    const words = qn.split(" ").filter(Boolean);
    if (!words.length) return { results: index.docs.map((d) => ({ org: d.org, score: 0, matched: new Set() })), mode: "all", query: "" };
    const strong = words.filter((w) => !WEAK.has(w));
    const required = strong.length ? strong : words;
    const per = words.map((w) => ({ w, hits: matchesFor(w, index.vocab), required: required.includes(w) }));
    const joined = qn.replace(/ /g, "");

    const score = (d, needAll) => {
      let total = 0, matchedReq = 0;
      const matched = new Set();
      for (const { hits, required: req } of per) {
        let best = 0;
        for (const [field, weight] of FIELDS) {
          for (const t of d.sets[field]) {
            const h = hits.get(t);
            if (!h || (h.syn && weight < 2)) continue;
            const v = h.s * weight * (h.syn && weight < 4 ? 0.4 : 1);
            matched.add(t);
            if (v > best) best = v;
          }
        }
        if (best) { total += best; if (req) matchedReq++; }
      }
      const reqCount = per.filter((p) => p.required).length;
      if (needAll && matchedReq < reqCount) return null;
      if (!needAll && !matchedReq) return null;
      if (d.nameNorm === qn) total += 40;
      else if (d.nameNorm.startsWith(qn)) total += 25;
      else if (d.nameNorm.includes(qn)) total += 15;
      if (d.sets.alias.has(joined)) total += 30;
      return { org: d.org, score: total + matchedReq * 3, matched };
    };

    let mode = "all";
    let results = index.docs.map((d) => score(d, true)).filter(Boolean);
    if (!results.length) { mode = "any"; results = index.docs.map((d) => score(d, false)).filter(Boolean); }
    if (!results.length) mode = "none";
    results.sort((a, b) => b.score - a.score || a.org.name.localeCompare(b.org.name));

    // "Did you mean": closest name words to each unmatched query word.
    let suggestion = "";
    if (mode !== "all") {
      const fixed = words.map((w) => {
        if (WEAK.has(w)) return w;
        let best = w, bestD = 3;
        for (const t of index.nameVocab) {
          if (t.length < 3) continue;
          const d = lev(w, t, 2);
          if (d < bestD) { bestD = d; best = t; }
        }
        return best;
      });
      const s = fixed.join(" ");
      if (s !== qn) suggestion = s;
    }
    return { results, mode, query: qn, suggestion };
  }

  // Wrap words that matched the query in <mark>. Expects plain text; returns escaped HTML.
  function highlight(text, matched, esc) {
    if (!matched || !matched.size) return esc(text);
    return String(text || "").split(/(\s+)/).map((part) => {
      const n = norm(part);
      return n && n.split(" ").some((t) => matched.has(t)) ? `<mark>${esc(part)}</mark>` : esc(part);
    }).join("");
  }

  return { buildIndex, search, highlight, norm };
})();
