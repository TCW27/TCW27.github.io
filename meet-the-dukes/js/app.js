// Meet the Dukes – single-page app. No build step: open index.html.
// Changes are saved in this browser (localStorage) until the team adds a shared database.

(() => {
  "use strict";

  // ---------- Storage ----------
  const KEY = "meetTheDukes.v6";
  const SESSION_KEY = "meetTheDukes.session";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const saved = load();
  const state = {
    edits: saved.edits || {},                 // orgId -> fields its leaders changed
    created: saved.created || [],             // organizations added by admins
    addedEvents: saved.addedEvents || [],
    removedEvents: saved.removedEvents || [],
    passOverrides: saved.passOverrides || {}, // orgId or "admin" -> new passcode fingerprint
    favorites: saved.favorites || { orgs: [], events: [] },
    flags: saved.flags || {},                 // orgId -> { reason, date }
    reviewed: saved.reviewed || {},           // orgId -> ISO date of last admin review
    dismissedReminders: saved.dismissedReminders || [],
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { toast("Your browser blocked saving. Changes will be lost when you close this tab."); } };

  let ORGS = [], EVENTS = [], INDEX = null, BY_ID = new Map();
  let lastHash = location.hash;
  function rebuild() {
    ORGS = SEED_ORGS.concat(state.created).map((o) => placeInCollege(state.edits[o.id] ? { ...o, ...state.edits[o.id] } : o));
    BY_ID = new Map(ORGS.map((o) => [o.id, o]));
    INDEX = MTDSearch.buildIndex(ORGS);
    EVENTS = SEED_EVENTS.concat(state.addedEvents).filter((e) => !state.removedEvents.includes(e.id));
  }
  rebuild();

  // ---------- Sign-in ----------
  let session = (() => { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch { return null; } })();
  const setSession = (s) => {
    session = s;
    try { s ? sessionStorage.setItem(SESSION_KEY, JSON.stringify(s)) : sessionStorage.removeItem(SESSION_KEY); } catch { /* private mode */ }
  };
  const isAdmin = () => session?.kind === "admin";
  const isLeaderOf = (id) => session?.kind === "leader" && session.orgId === id;
  const canEdit = (id) => isLeaderOf(id) || isAdmin();
  const fingerprint = (id, pass) => sha256(`mtd:${id}:${String(pass).trim().toLowerCase()}`);
  const expected = (id) => state.passOverrides[id] || (id === "admin" ? ADMIN_HASH : ORG_HASHES[id]);
  const checkPass = (id, pass) => !!expected(id) && fingerprint(id, pass) === expected(id);
  const WORDS = "maple river purple gold quad ridge valley cedar falcon harbor meadow summit lantern orchard canyon beacon willow aspen comet ember forest garnet hollow island jasper juniper kestrel lagoon marble oasis pebble quartz raven sierra thistle velvet walnut zephyr acorn birch clover glacier heron lilac olive pine sage tulip violet wren anchor bison cobalt fable hazel iris koala lemon otter pearl ruby timber".split(" ");
  const newPasscode = () => {
    const r = new Uint32Array(3);
    crypto.getRandomValues(r);
    return `${WORDS[r[0] % WORDS.length]}-${WORDS[r[1] % WORDS.length]}-${10 + (r[2] % 90)}`;
  };

  // ---------- Helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TZ = "America/New_York"; // every event is at JMU, so always show Eastern time
  const fmtDate = (iso) => new Date(iso).toLocaleString(undefined, { timeZone: TZ, weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const fmtDay = (iso) => new Date(iso).toLocaleDateString(undefined, { timeZone: TZ, month: "long", day: "numeric" });
  const easternDay = (d) => { const [m, dd, y] = d.toLocaleDateString("en-US", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).split("/"); return Date.UTC(+y, +m - 1, +dd); };
  const daysUntil = (iso) => {
    const d = new Date(iso);
    const diff = Math.round((easternDay(d) - easternDay(new Date())) / 86400000);
    return d < new Date() ? Math.min(-1, diff) : diff;
  };
  // A recruitment step's time: all-day dates show no clock time; a set end time shows as a range.
  const recWhen = (r) => {
    const d = new Date(r.date);
    const day = d.toLocaleDateString(undefined, { timeZone: TZ, weekday: "short", month: "short", day: "numeric" });
    if (r.allDay) return day;
    const t = (x) => x.toLocaleTimeString(undefined, { timeZone: TZ, hour: "numeric", minute: "2-digit" });
    return r.end ? `${day}, ${t(d)} – ${t(new Date(r.end))}` : `${day}, ${t(d)}`;
  };
  const inDays = (n) => (n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`);
  const orgById = (id) => BY_ID.get(id);
  const evEnd = (e) => e.end || e.date;
  const isUpcoming = (e) => daysUntil(evEnd(e)) >= 0;
  const notListed = (v) => (v ? esc(v) : `<span class="muted">Not listed yet</span>`);
  const initials = (name) => esc(String(name).replace(/\(.*?\)/g, "").replace(/[^A-Za-z ]/g, "").split(" ").filter((w) => w && !/^(of|the|and|at|for)$/i.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join(""));
  const logoImg = (o, cls = "logo") =>
    o.logo ? `<img class="${cls}" src="${esc(o.logo)}" alt="" loading="lazy">`
           : `<span class="${cls} logo-fallback" aria-hidden="true">${initials(o.name)}</span>`;
  const eventWhen = (e) => {
    const s = new Date(e.date), en = new Date(evEnd(e));
    const time = (d) => d.toLocaleTimeString(undefined, { timeZone: TZ, hour: "numeric", minute: "2-digit" });
    if (easternDay(s) === easternDay(en)) {
      return `${s.toLocaleDateString(undefined, { timeZone: TZ, weekday: "long", month: "long", day: "numeric" })}, ${time(s)}${e.end ? ` – ${time(en)}` : ""}`;
    }
    return `Ongoing through ${en.toLocaleDateString(undefined, { timeZone: TZ, weekday: "long", month: "long", day: "numeric" })}`;
  };
  const isFav = (type, id) => state.favorites[type].includes(id);
  const toggleFav = (type, id) => {
    const list = state.favorites[type];
    const i = list.indexOf(id);
    i >= 0 ? list.splice(i, 1) : list.push(id);
    save();
    return i < 0;
  };
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const validEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  const validUrl = (s) => /^https?:\/\/\S+\.\S+/.test(s);
  const toEmbed = (url) => {
    if (!url) return "";
    let m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([\w-]{11})/);
    if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
    m = url.match(/vimeo\.com\/(\d+)/);
    if (m) return `https://player.vimeo.com/video/${m[1]}`;
    m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]{20,})/);
    if (m) return `https://drive.google.com/file/d/${m[1]}/preview`;
    return "";
  };
  const videoHost = (url) => (/vimeo/.test(url) ? "Vimeo" : /drive\.google/.test(url) ? "Google Drive" : "YouTube");

  // Uploaded videos and photos live in IndexedDB (browser file storage), keyed "<orgId>:video" / "<orgId>:photo".
  const Media = (() => {
    let dbp;
    const db = () => dbp || (dbp = new Promise((res, rej) => {
      const r = indexedDB.open("meetTheDukesMedia", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("media");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
    const run = async (mode, fn) => {
      const d = await db();
      return new Promise((res, rej) => {
        const t = d.transaction("media", mode);
        const req = fn(t.objectStore("media"));
        t.oncomplete = () => res(req && req.result);
        t.onerror = () => rej(t.error);
      });
    };
    const urls = new Map();
    return {
      get: (k) => run("readonly", (st) => st.get(k)),
      put: (k, v) => { urls.delete(k); return run("readwrite", (st) => st.put(v, k)); },
      del: (k) => { urls.delete(k); return run("readwrite", (st) => st.delete(k)); },
      // A club's photos: a list under "<id>:photos" (older pages saved one photo under "<id>:photo").
      async photos(id) {
        const list = await this.get(`${id}:photos`).catch(() => null);
        if (Array.isArray(list)) return list;
        const one = await this.get(`${id}:photo`).catch(() => null);
        return one ? [one] : [];
      },
      async photoUrls(id) {
        const k = `${id}:photos`;
        if (urls.has(k)) return urls.get(k);
        const list = (await this.photos(id)).map((b) => URL.createObjectURL(b));
        urls.set(k, list);
        return list;
      },
      forget(id) { urls.delete(`${id}:photos`); urls.delete(`${id}:photo`); urls.delete(`${id}:video`); },
      async url(k) {
        if (urls.has(k)) return urls.get(k);
        const blob = await this.get(k).catch(() => null);
        const u = blob ? URL.createObjectURL(blob) : "";
        urls.set(k, u);
        return u;
      },
    };
  })();

  // What fills the video box, in order: uploaded video, video link, bundled video, photos (as a slideshow), logo cover.
  const coverHtml = (o, note = "Intro video coming soon") =>
    `<div class="cover">${logoImg(o, "logo logo-xl")}<p class="cover-name">${esc(o.name)}</p><p class="cover-note">${esc(note)}</p></div>`;
  function carouselHtml(urls, name) {
    if (!urls.length) return "";
    if (urls.length === 1) return `<figure class="profile-photo"><img src="${esc(urls[0])}" alt="${esc(name)}"></figure>`;
    return `<div class="carousel" data-index="0" tabindex="0" role="region" aria-roledescription="carousel" aria-label="${esc(name)} photos">
      <div class="car-viewport"><div class="car-track">${urls.map((u, i) => `<figure class="car-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${urls.length}"><img src="${esc(u)}" alt="${esc(name)} photo ${i + 1}" draggable="false" ${i ? 'loading="lazy"' : ""}></figure>`).join("")}</div></div>
      <button type="button" class="car-btn car-prev" aria-label="Previous photo">‹</button>
      <button type="button" class="car-btn car-next" aria-label="Next photo">›</button>
      <div class="car-dots">${urls.map((_, i) => `<button type="button" class="car-dot" data-slide="${i}" aria-label="Show photo ${i + 1}" ${i ? "" : 'aria-current="true"'}></button>`).join("")}</div>
      <span class="car-count" aria-live="polite">1 / ${urls.length}</span>
    </div>`;
  }
  function hasVideo(o, { videoSrc = "", link = o.videoUrl } = {}) { return !!(videoSrc || toEmbed(link) || o.videoFile); }
  function mediaHtml(o, { videoSrc = "", photos = null, link = o.videoUrl, preview = false } = {}) {
    if (videoSrc) return `<video src="${esc(videoSrc)}" controls preload="metadata" playsinline title="Introduction video for ${esc(o.name)}"></video>`;
    const embed = toEmbed(link);
    if (!embed && o.videoFile) return `<video class="${o.videoShape === "portrait" ? "portrait" : ""}" src="${esc(o.videoFile)}" ${o.videoPoster ? `poster="${esc(o.videoPoster)}"` : ""} controls preload="metadata" playsinline title="Introduction video for ${esc(o.name)}"></video>`;
    if (embed) return `<iframe src="${esc(embed)}" title="Introduction video for ${esc(o.name)}" allow="autoplay; fullscreen" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>
      ${preview ? "" : `<p class="meta"><a href="${esc(link)}" target="_blank" rel="noopener">Watch on ${videoHost(link)} ↗</a></p>`}`;
    const pics = photos && photos.length ? photos : o.photos && o.photos.length ? o.photos : o.photo ? [o.photo] : [];
    if (pics.length) return carouselHtml(pics, o.name);
    return coverHtml(o, preview ? (link ? "That link isn't a YouTube, Vimeo or Google Drive video yet" : "Add a video or photos so this space isn't empty") : "Intro video coming soon");
  }
  async function hydrateMedia(o) {
    const slot = $("#media-slot");
    if (!slot || slot.dataset.org !== o.id) return;
    if (!o.mediaVideo && !o.mediaPhotos && !o.mediaPhoto) {
      // Nothing uploaded: still show bundled photos under a video.
      if (hasVideo(o) && o.photos && o.photos.length) { $("#photo-slot").innerHTML = carouselHtml(o.photos, o.name); $$("#photo-slot .carousel").forEach(setupCarousel); }
      return;
    }
    const videoSrc = o.mediaVideo ? await Media.url(`${o.id}:video`) : "";
    const photos = o.mediaPhotos || o.mediaPhoto ? await Media.photoUrls(o.id) : [];
    if ($("#media-slot")?.dataset.org !== o.id) return;
    $("#media-slot").innerHTML = mediaHtml(o, { videoSrc, photos });
    // With a video on top, the photos get their own slideshow underneath.
    const pics = photos.length ? photos : o.photos || [];
    $("#photo-slot").innerHTML = hasVideo(o, { videoSrc }) && pics.length ? carouselHtml(pics, o.name) : "";
    $$("#media-slot .carousel, #photo-slot .carousel").forEach(setupCarousel);
  }

  // ---------- Slideshow ----------
  function goSlide(c, i) {
    const n = c.querySelectorAll(".car-slide").length;
    i = (i + n) % n;
    c.dataset.index = i;
    c.querySelector(".car-track").style.transform = `translateX(${-i * 100}%)`;
    c.querySelectorAll(".car-dot").forEach((d, k) => (k === i ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
    c.querySelector(".car-count").textContent = `${i + 1} / ${n}`;
  }
  function setupCarousel(c) {
    if (c.dataset.ready) return;
    c.dataset.ready = "1";
    let x0 = null;
    const vp = c.querySelector(".car-viewport");
    vp.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
    vp.addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) goSlide(c, +c.dataset.index + (dx < 0 ? 1 : -1));
    });
    c.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); goSlide(c, +c.dataset.index + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goSlide(c, +c.dataset.index - 1); }
    });
  }

  // ---------- Photo cropper ----------
  // Opens a dialog to position, zoom and rotate a photo. Resolves with a JPEG Blob, or null if skipped.
  function cropImage(file, { aspect = 16 / 9, outW = 1600, title = "Adjust your photo", step = "" } = {}) {
    return new Promise((resolve) => {
      const src = URL.createObjectURL(file);
      const img = new Image();
      let done = false;
      const finish = (v) => {
        if (done) return;
        done = true;
        URL.revokeObjectURL(src);
        const d = $("#modal");
        d.removeEventListener("close", onClose);
        if (d.open) d.close?.();
        d.removeAttribute("open");
        resolve(v);
      };
      const onClose = () => finish(null);
      img.onerror = () => { toast("That photo couldn't be opened. Try a JPG or PNG (iPhone HEIC photos may need converting)."); finish(null); };
      img.onload = () => {
        modal(`<h2>${esc(title)}</h2>${step ? `<p class="meta">${esc(step)}</p>` : ""}
          <div class="crop-stage" tabindex="0" style="aspect-ratio:${aspect}" aria-label="Crop area. Drag, or use the arrow keys, to move the photo. Plus and minus zoom.">
            <img class="crop-img" src="${src}" alt="" draggable="false"><div class="crop-grid" aria-hidden="true"></div>
          </div>
          <div class="crop-controls">
            <label class="crop-zoom"><span>Zoom</span><input type="range" id="crop-zoom" min="1" max="4" step="0.01" value="1"></label>
            <button type="button" class="btn small ghost" id="crop-rotate" aria-label="Rotate 90 degrees">↻ Rotate</button>
            <button type="button" class="btn small ghost" id="crop-reset">Reset</button>
          </div>
          <p class="meta">Drag the photo to choose what shows. ${aspect === 1 ? "It will appear as a square." : "It will appear in a wide frame on your page."}</p>
          <div class="crop-actions"><button type="button" class="btn ghost" id="crop-cancel">${step ? "Skip this photo" : "Cancel"}</button><button type="button" class="btn" id="crop-ok">Use photo</button></div>`);
        const d = $("#modal");
        d.classList.add("modal-wide");
        d.addEventListener("close", onClose);
        const stage = $(".crop-stage", d), pic = $(".crop-img", d), zoomEl = $("#crop-zoom", d);
        const w = img.naturalWidth, h = img.naturalHeight;
        let rot = 0, zoom = 1, x = 0, y = 0;
        pic.style.width = w + "px"; pic.style.height = h + "px";
        const dims = () => {
          const W = stage.clientWidth, H = stage.clientHeight;
          const rw = rot % 2 ? h : w, rh = rot % 2 ? w : h;
          const sc = Math.max(W / rw, H / rh) * zoom;
          return { W, H, rw, rh, sc };
        };
        const draw = () => {
          const { W, H, rw, rh, sc } = dims();
          const mx = Math.max(0, (rw * sc - W) / 2), my = Math.max(0, (rh * sc - H) / 2);
          x = Math.min(mx, Math.max(-mx, x)); y = Math.min(my, Math.max(-my, y));
          pic.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${rot * 90}deg) scale(${sc})`;
        };
        const setZoom = (z) => { zoom = Math.min(4, Math.max(1, z)); zoomEl.value = zoom; draw(); };
        let drag = null;
        stage.addEventListener("pointerdown", (e) => { drag = { px: e.clientX, py: e.clientY, x, y }; stage.setPointerCapture(e.pointerId); stage.classList.add("dragging"); });
        stage.addEventListener("pointermove", (e) => { if (!drag) return; x = drag.x + e.clientX - drag.px; y = drag.y + e.clientY - drag.py; draw(); });
        const end = () => { drag = null; stage.classList.remove("dragging"); };
        stage.addEventListener("pointerup", end);
        stage.addEventListener("pointercancel", end);
        stage.addEventListener("wheel", (e) => { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); }, { passive: false });
        stage.addEventListener("keydown", (e) => {
          const k = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
          if (k) { e.preventDefault(); x += k[0]; y += k[1]; draw(); }
          if (e.key === "+" || e.key === "=") setZoom(zoom + 0.1);
          if (e.key === "-") setZoom(zoom - 0.1);
        });
        zoomEl.addEventListener("input", () => setZoom(+zoomEl.value));
        $("#crop-rotate", d).addEventListener("click", () => { rot = (rot + 1) % 4; x = y = 0; draw(); });
        $("#crop-reset", d).addEventListener("click", () => { rot = 0; x = y = 0; setZoom(1); });
        $("#crop-cancel", d).addEventListener("click", () => finish(null));
        $("#crop-ok", d).addEventListener("click", () => {
          const { W, sc } = dims();
          const k = outW / W, outH = Math.round(outW / aspect);
          const c = document.createElement("canvas");
          c.width = outW; c.height = outH;
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, outW, outH);
          ctx.translate(outW / 2 + x * k, outH / 2 + y * k);
          ctx.rotate((rot * Math.PI) / 2);
          ctx.scale(sc * k, sc * k);
          ctx.drawImage(img, -w / 2, -h / 2);
          c.toBlob((b) => finish(b), "image/jpeg", 0.86);
        });
        requestAnimationFrame(draw);
        stage.focus();
      };
      img.src = src;
    });
  }
  const blobToDataUrl = (b) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });

  const blurb = (o) => { const t = o.about || o.mission || ""; return t.length > 160 ? t.slice(0, t.lastIndexOf(" ", 160)) + "…" : t; };

  // Motion: skipped entirely for people whose device asks to reduce motion.
  const reduceMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smooth = () => (reduceMotion() ? "auto" : "smooth");
  let animateFrom = 0; // index of the first result card that should animate in (Infinity = none)
  let revealObserver = null;
  function observeReveals() {
    const els = $$("[data-reveal]:not(.revealed)");
    if (!els.length) return;
    if (reduceMotion() || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("revealed")); return; }
    revealObserver = revealObserver || new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("revealed"); revealObserver.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => revealObserver.observe(e));
  }

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove("show"), 3200);
  }

  function modal(html) {
    const d = $("#modal");
    d.classList.remove("modal-wide");
    $("#modal-body").innerHTML = html;
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
  }

  // Calendar file (.ics) with a one-day-before alert.
  function downloadIcs({ id, title, date, end, location, description }) {
    const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const clean = (s) => String(s || "").replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
    const endIso = end || new Date(new Date(date).getTime() + 3600000).toISOString();
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Meet the Dukes//EN", "BEGIN:VEVENT",
      `UID:${id}@meetthedukes`, `DTSTAMP:${stamp(new Date().toISOString())}`, `DTSTART:${stamp(date)}`, `DTEND:${stamp(endIso)}`,
      `SUMMARY:${clean(title)}`, `LOCATION:${clean(location)}`, `DESCRIPTION:${clean(description)}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${clean(title)}`, "TRIGGER:-P1D", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = `${slug(title) || "event"}.ics`;
    document.body.append(a);
    a.click();
    a.remove();
    toast("Calendar file downloaded. Open it to add the event with a reminder.");
  }

  const favButton = (type, id, label = "Save") =>
    `<button type="button" class="fav ${isFav(type, id) ? "on" : ""}" data-fav="${type}" data-id="${esc(id)}" data-label="${esc(label)}" aria-pressed="${isFav(type, id)}">${isFav(type, id) ? "★ Saved" : `☆ ${label}`}</button>`;

  // ---------- Routing ----------
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [path, qs = ""] = raw.split("?");
    const parts = path.split("/").filter(Boolean).map(decodeURIComponent);
    return { route: parts[0] || "", id: parts[1] || "", params: new URLSearchParams(qs) };
  }
  let chrome = { title: "", crumbs: [] };
  const setChrome = (title, crumbs = []) => { chrome = { title, crumbs }; };

  // ---------- Directory & search ----------
  const PAGE = 24;
  const filters = { q: "", category: "", college: "", interests: new Set(), sort: "best", limit: PAGE };
  // Special category: profiles our team has checked with the organization.
  const VERIFIED = "Verified by our team";
  const inCategory = (o, c) => !c || (c === VERIFIED ? !!o.verified : o.category === c);
  const inCollege = (o, c) => !c || (o.colleges || []).includes(c);
  const isCollege = (c) => COLLEGES.some((x) => x.name === c);
  // Small label on cards: a council or honor society if there is one, then the college, then the category.
  const orgLabel = (o) => o.council || (o.colleges || [])[0] || o.category;
  const POPULAR = ["Greek life", "Club sports", "Business", "Volunteer", "Dance", "Premed", "A cappella", "Gaming"];

  function readFilters(params) {
    filters.q = params.get("q") || "";
    filters.category = CATEGORIES.includes(params.get("c")) || params.get("c") === VERIFIED ? params.get("c") : "";
    // Older links used "College of Business" as a category.
    filters.college = [params.get("college"), params.get("c")].find(isCollege) || "";
    filters.interests = new Set((params.get("i") || "").split("|").filter((i) => INTERESTS.includes(i)));
    filters.sort = params.get("sort") === "az" ? "az" : "best";
  }
  function writeFilters() {
    const p = new URLSearchParams();
    if (filters.q) p.set("q", filters.q);
    if (filters.category) p.set("c", filters.category);
    if (filters.college) p.set("college", filters.college);
    if (filters.interests.size) p.set("i", [...filters.interests].join("|"));
    if (filters.sort === "az") p.set("sort", "az");
    const hash = "#/" + (p.toString() ? "?" + p.toString() : "");
    try { history.replaceState(null, "", hash); lastHash = hash; } catch { /* some browsers block this for local files */ }
  }

  function runSearch() {
    const r = MTDSearch.search(INDEX, filters.q);
    const byInterest = (x) => !filters.interests.size || x.org.interests.some((i) => filters.interests.has(i));
    const pool = r.results.filter(byInterest);
    const counts = {};
    // Each menu's numbers take the other menu's choice into account, so they match what a click will show.
    const forCategories = pool.filter((x) => inCollege(x.org, filters.college));
    const forColleges = pool.filter((x) => inCategory(x.org, filters.category));
    const add = (k) => { counts[k] = (counts[k] || 0) + 1; };
    forCategories.forEach(({ org }) => { add(org.category); if (org.verified) add(VERIFIED); });
    forColleges.forEach(({ org }) => (org.colleges || []).forEach(add));
    let list = forCategories.filter((x) => inCategory(x.org, filters.category));
    if (!filters.q || filters.sort === "az") {
      list = list.slice().sort((a, b) => filters.sort === "az" || filters.q
        ? a.org.name.localeCompare(b.org.name)
        : (b.org.verified ? 1 : 0) - (a.org.verified ? 1 : 0) || a.org.name.localeCompare(b.org.name));
      if (!filters.q && filters.sort !== "az") list = takeTurns(list);
    }
    return { ...r, list, counts, total: forCategories.length, totalColleges: forColleges.length };
  }
  // Recommended order: verified groups first, then one group from each college and category in turn,
  // so no single college or category fills the top of the list.
  function takeTurns(list) {
    const turn = new Map(), seen = new Map();
    list.forEach((x) => {
      const group = (x.org.verified ? "v:" : "") + ((x.org.colleges || [])[0] || x.org.category);
      turn.set(x, seen.get(group) || 0);
      seen.set(group, turn.get(x) + 1);
    });
    return list.slice().sort((a, b) => (b.org.verified ? 1 : 0) - (a.org.verified ? 1 : 0) || turn.get(a) - turn.get(b));
  }

  function viewBrowse() {
    setChrome("Find Your People at JMU", [["Organizations"]]);
    return `
      <section class="search-hero" aria-label="Search">
        <label for="search" class="search-label">What are you into?</label>
        <div class="searchbox">
          <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
          <input id="search" type="search" autocomplete="off" spellcheck="false" value="${esc(filters.q)}"
            placeholder="Search clubs, sports, interests…" role="combobox" aria-autocomplete="list"
            aria-expanded="false" aria-controls="suggest" aria-describedby="search-hint">
          <ul id="suggest" class="suggest" role="listbox" aria-label="Suggestions" hidden></ul>
        </div>
        <p id="search-hint" class="popular">Try:
          ${POPULAR.map((p) => `<button type="button" class="pop" data-q="${esc(p)}">${esc(p)}</button>`).join("")}
        </p>
      </section>

      <div class="layout">
        <aside class="sidenav" aria-label="Filters">
          <h2 id="cat-h">Categories</h2>
          <ul id="cat-list" aria-labelledby="cat-h"></ul>
          <h2 id="col-h">Colleges</h2>
          <ul id="college-list" aria-labelledby="col-h"></ul>
        </aside>

        <div>
          <details class="interest-filter" ${filters.interests.size ? "open" : ""}>
            <summary>Filter by interest <span id="int-count" class="pill"></span></summary>
            <div class="chips" role="group" aria-label="Interests">
              ${INTERESTS.map((i) => `<button type="button" class="chip" data-interest="${esc(i)}">${esc(i)}</button>`).join("")}
            </div>
          </details>
          <div class="results-bar">
            <p class="count" id="count" role="status" aria-live="polite"></p>
            <div class="results-tools">
              <button type="button" class="linkbtn" id="clear-filters" hidden>Clear all</button>
              <label class="sort">Sort
                <select id="sort">
                  <option value="best">${filters.q ? "Best match" : "Recommended"}</option>
                  <option value="az">A–Z</option>
                </select>
              </label>
            </div>
          </div>
          <div id="dym"></div>
          <div class="org-list" id="results"></div>
          <p class="more" id="more"></p>
          <div id="gallery-wrap"></div>
        </div>
      </div>`;
  }

  function updateResults() {
    const r = runSearch();
    const { list, counts, total, totalColleges } = r;

    $("#cat-list").innerHTML =
      `<li><button type="button" data-category="" class="${filters.category ? "" : "on"}" aria-pressed="${!filters.category}">All <span class="n">${total}</span></button></li>` +
      `<li class="cat-verified"><button type="button" data-category="${esc(VERIFIED)}" class="${filters.category === VERIFIED ? "on" : ""}" aria-pressed="${filters.category === VERIFIED}" ${counts[VERIFIED] ? "" : "data-empty"}><span><span class="vcheck" aria-hidden="true">✓</span> Verified <span class="sr-only">by our team</span></span> <span class="n">${counts[VERIFIED] || 0}</span></button></li>` +
      CATEGORIES.map((c) => `<li><button type="button" data-category="${esc(c)}" class="${c === filters.category ? "on" : ""}" aria-pressed="${c === filters.category}" ${counts[c] ? "" : "data-empty"}><span>${esc(c).replace("Pre-Professional", `<span class="nowrap">Pre-Professional</span>`)}</span> <span class="n">${counts[c] || 0}</span></button></li>`).join("");
    $("#college-list").innerHTML =
      `<li><button type="button" data-college="" class="${filters.college ? "" : "on"}" aria-pressed="${!filters.college}">All <span class="n">${totalColleges}</span></button></li>` +
      COLLEGES.map((c) => `<li><button type="button" data-college="${esc(c.name)}" class="${c.name === filters.college ? "on" : ""}" aria-pressed="${c.name === filters.college}" ${counts[c.name] ? "" : "data-empty"}><span>${esc(c.short)}</span> <span class="n">${counts[c.name] || 0}</span></button></li>`).join("");
    $$(".chip[data-interest]").forEach((b) => { const on = filters.interests.has(b.dataset.interest); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $("#int-count").textContent = filters.interests.size || "";
    $("#sort").value = filters.sort;
    $("#sort").options[0].textContent = filters.q ? "Best match" : "Recommended";
    $("#clear-filters").hidden = !(filters.q || filters.category || filters.college || filters.interests.size);

    const what = [filters.q && `“${esc(filters.q.trim())}”`, filters.category && esc(filters.category), filters.college && esc(filters.college), filters.interests.size && [...filters.interests].map(esc).join(", ")].filter(Boolean).join(" · ");
    $("#count").innerHTML = `<strong>${list.length}</strong> ${list.length === 1 ? "organization" : "organizations"}${what ? ` for ${what}` : ""}`;

    let dym = "";
    if (filters.q && r.mode === "any") dym = `<p class="notice slim">No exact match for “${esc(filters.q.trim())}”, so these are the closest results.${r.suggestion ? ` Did you mean <button type="button" class="linkbtn" data-q="${esc(r.suggestion)}">${esc(r.suggestion)}</button>?` : ""}</p>`;
    if (filters.q && !list.length) {
      dym = `<div class="empty-state"><h2>No organizations match “${esc(filters.q.trim())}”</h2>
        ${r.suggestion ? `<p>Did you mean <button type="button" class="linkbtn" data-q="${esc(r.suggestion)}">${esc(r.suggestion)}</button>?</p>` : ""}
        <p>Try a broader word, check the spelling, or ${filters.category || filters.college || filters.interests.size ? `<button type="button" class="linkbtn" id="clear-narrow">search all categories, colleges and interests</button>` : "browse a category on the left"}.</p></div>`;
    } else if (!list.length) {
      dym = `<div class="empty-state"><h2>Nothing here yet</h2><p>No organizations match these filters. <button type="button" class="linkbtn" id="clear-narrow">Clear filters</button></p></div>`;
    }
    $("#dym").innerHTML = dym;

    $("#results").innerHTML = list.slice(0, filters.limit).map((x) => orgCard(x.org, x.matched)).join("");
    if (!reduceMotion() && Number.isFinite(animateFrom)) {
      $$("#results .org").forEach((c, i) => { if (i >= animateFrom) { c.classList.add("enter"); c.style.setProperty("--i", Math.min(i - animateFrom, 10)); } });
    }
    animateFrom = Infinity;
    const left = list.length - filters.limit;
    $("#more").innerHTML = left > 0 ? `<button type="button" class="btn ghost" id="show-more">Show ${Math.min(left, PAGE * 2)} more</button> <span class="meta">${left} left</span>` : "";
    $("#gallery-wrap").innerHTML = !filters.q && !filters.category && !filters.college && !filters.interests.size ? `
      <div class="section-head" data-reveal><h2>Scenes from Student Org Night</h2></div>
      <div class="gallery" data-reveal>
        ${GALLERY.map((g) => `<figure><img src="${esc(g.src)}" alt="${esc(g.caption)}" loading="lazy"><figcaption>${esc(g.caption)}</figcaption></figure>`).join("")}
      </div>` : "";
    writeFilters();
    observeReveals();
  }

  function orgCard(o, matched) {
    const next = o.recruitment.filter((r) => daysUntil(r.date) >= 0).sort((a, b) => new Date(a.date) - new Date(b.date))[0];
    const hl = (t) => MTDSearch.highlight(t, matched, esc);
    return `
      <article class="org">
        <a class="org-link" href="#/org/${esc(o.id)}">
          <div class="org-head">
            ${logoImg(o)}
            <div>
              <span class="cat">${esc(orgLabel(o))}</span>
              <h3>${hl(o.name)}</h3>
              ${o.verified ? `<span class="verified-line">✓ Verified by our team</span>` : ""}
            </div>
          </div>
          ${state.flags[o.id] ? `<span class="flagnote">Info may be outdated</span>` : ""}
          <p>${hl(blurb(o))}</p>
          ${o.timeCommitment ? `<p class="facts"><strong>Time:</strong> ${esc(o.timeCommitment)}</p>` : ""}
          ${next ? `<p class="facts"><strong>Next:</strong> ${esc(next.label)}, ${fmtDay(next.date)}</p>` : o.recruitmentInfo ? `<p class="facts"><strong>Joining:</strong> ${esc(o.recruitmentInfo.length > 70 ? o.recruitmentInfo.slice(0, o.recruitmentInfo.lastIndexOf(" ", 70)) + "…" : o.recruitmentInfo)}</p>` : ""}
        </a>
        <div class="org-actions">
          <a class="textlink" href="#/org/${esc(o.id)}" tabindex="-1" aria-hidden="true">View page →</a>
          ${favButton("orgs", o.id)}
        </div>
      </article>`;
  }

  // Autocomplete under the search box.
  let activeSuggest = -1;
  function updateSuggest() {
    const box = $("#suggest"), input = $("#search");
    if (!box) return;
    const q = filters.q.trim();
    if (q.length < 2 || document.activeElement !== input) { box.hidden = true; input?.setAttribute("aria-expanded", "false"); return; }
    const r = MTDSearch.search(INDEX, q);
    const qn = MTDSearch.norm(q);
    const cats = [VERIFIED, ...CATEGORIES].filter((c) => MTDSearch.norm(c).includes(qn)).slice(0, 2);
    const cols = COLLEGES.filter((c) => MTDSearch.norm(c.name).includes(qn) || c.code.toLowerCase() === qn).slice(0, 2);
    const items = [
      ...cols.map((c) => ({ kind: "college", label: c.name, html: `<span class="sg-kind">College</span> ${esc(c.name)}` })),
      ...cats.map((c) => ({ kind: "cat", label: c, html: `<span class="sg-kind">Category</span> ${esc(c)}` })),
      ...r.results.slice(0, 6).map((x) => ({ kind: "org", id: x.org.id, html: `${logoImg(x.org, "logo logo-xs")}<span><strong>${MTDSearch.highlight(x.org.name, x.matched, esc)}</strong><small>${esc(orgLabel(x.org))}</small></span>` })),
    ];
    if (!items.length) { box.hidden = true; input.setAttribute("aria-expanded", "false"); return; }
    activeSuggest = -1;
    box.innerHTML = items.map((it, i) => `<li role="option" id="sg-${i}" class="sg" data-kind="${it.kind}" ${it.id ? `data-id="${esc(it.id)}"` : ""} ${it.label ? `data-label="${esc(it.label)}"` : ""}>${it.html}</li>`).join("")
      + `<li class="sg-all" role="option" id="sg-all" data-kind="all">See all results for “${esc(q)}” <kbd>Enter</kbd></li>`;
    box.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }
  function chooseSuggest(li) {
    const box = $("#suggest");
    box.hidden = true;
    if (li.dataset.kind === "org") location.hash = `#/org/${encodeURIComponent(li.dataset.id)}`;
    else if (li.dataset.kind === "cat") { filters.q = ""; $("#search").value = ""; filters.category = li.dataset.label; filters.limit = PAGE; updateResults(); }
    else if (li.dataset.kind === "college") { filters.q = ""; $("#search").value = ""; filters.college = li.dataset.label; filters.limit = PAGE; updateResults(); }
    else { $("#search").blur(); $("#results").scrollIntoView({ behavior: smooth(), block: "start" }); }
  }

  // ---------- Organization page ----------
  let editing = null; // { id, dirty }

  function viewOrg(id, params) {
    const o = orgById(id);
    if (!o) return viewNotFound("That organization isn't listed. It may have changed its name.");
    if (params.get("edit") && canEdit(id)) return viewOrgEdit(o);
    if (params.get("edit") && !canEdit(id)) {
      setChrome(o.name, [["Organizations", "#/"], [o.name]]);
      return signInCard({ orgId: id, note: `Sign in as a leader of ${o.name} to edit this page.`, ret: `#/org/${encodeURIComponent(id)}?edit=1` });
    }
    setChrome(o.name, [["Organizations", "#/"], [o.name]]);
    const events = EVENTS.filter((e) => e.orgId === o.id && isUpcoming(e)).sort((a, b) => new Date(a.date) - new Date(b.date));
    const flag = state.flags[o.id];
    const c = o.contact || {};
    const mine = canEdit(o.id);
    return `
      ${mine ? `<div class="owner-bar"><div><strong>${isAdmin() ? "You're signed in as a site admin." : "This is your organization's page."}</strong> Keep it current so new students know how to join.</div>
        <div class="owner-actions"><a class="btn" href="#/org/${esc(o.id)}?edit=1">✎ Edit this page</a>${isLeaderOf(o.id) ? `<a class="btn ghost" href="#/leaders">Leader dashboard</a>` : ""}</div></div>` : ""}
      ${flag ? `<div class="notice warn"><strong>Heads up:</strong> this listing was flagged as possibly outdated (“${esc(flag.reason)}”). Check with the organization before relying on it.</div>` : ""}
      <div class="profile-top">
        ${logoImg(o, "logo logo-lg")}
        <div>
          <div class="profile-tags">
            <a class="mini" href="#/?c=${encodeURIComponent(o.category)}">${esc(o.category)}</a>
            ${(o.colleges || []).map((c) => `<a class="mini" href="#/?college=${encodeURIComponent(c)}">${esc(c)}</a>`).join("")}
            ${o.council ? `<span class="mini">${esc(o.council)}</span>` : ""}
            ${o.interests.map((i) => `<a class="mini" href="#/?i=${encodeURIComponent(i)}">${esc(i)}</a>`).join("")}
            ${o.verified ? `<span class="mini verified">✓ Verified by our team</span>` : ""}
          </div>
          <p class="actions-row">
            ${favButton("orgs", o.id, "Save this organization")}
            <button type="button" class="linkbtn" data-copy-link>Copy link</button>
          </p>
        </div>
      </div>

      <div class="profile-grid">
        <div>
          <p class="intro">${esc(o.about || o.mission)}</p>
          ${o.about && o.mission ? `<p><strong>Mission:</strong> ${esc(o.mission)}</p>` : ""}
          <div class="section-head"><h2>What being a member looks like</h2></div>
          <p>${notListed(o.dayToDay)}</p>
          <dl class="facts-list">
            <dt>Requirements</dt><dd>${notListed(o.requirements)}</dd>
            <dt>Time commitment</dt><dd>${notListed(o.timeCommitment)}</dd>
            ${o.dues ? `<dt>Dues</dt><dd>${esc(o.dues)}</dd>` : ""}
            ${o.chapter ? `<dt>Chapter</dt><dd>${esc(o.chapter)}${o.established ? `, at JMU since ${esc(o.established)}` : ""}${o.founded ? ` (founded ${esc(o.founded)})` : ""}</dd>` : ""}
            ${o.gpa ? `<dt>Academics</dt><dd>${esc(o.gpa)}</dd>` : ""}
            ${o.league ? `<dt>League</dt><dd>${esc(o.league)}</dd>` : ""}
            ${o.members ? `<dt>Members</dt><dd>${esc(o.members)}</dd>` : ""}
            ${o.highlights && o.highlights.length ? `<dt>Highlights</dt><dd><ul class="highlights">${o.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul></dd>` : ""}
            ${o.philanthropy ? `<dt>Philanthropy</dt><dd>${esc(o.philanthropy)}${o.volunteerHours ? ` · ${esc(o.volunteerHours)} volunteer hours last year` : ""}</dd>` : ""}
            ${o.values ? `<dt>Values</dt><dd>${esc(o.values)}</dd>` : ""}
          </dl>

          ${o.intramural ? `
            <div class="section-head"><h2>Registration</h2></div>
            <dl class="facts-list">
              <dt>Season</dt><dd>${esc(o.intramural.season)}</dd>
              <dt>Format</dt><dd>${esc(o.intramural.format)}</dd>
              <dt>Free agents</dt><dd>${o.intramural.freeAgents ? "Yes, you can sign up without a team" : "No, register as a team"}</dd>
              <dt>How to register</dt><dd>${esc(o.intramural.registration)}</dd>
            </dl>` : ""}

          <div id="photo-slot" class="photo-slot"></div>

          <div class="section-head"><h2>Get in touch</h2></div>
          ${contactHtml(o)}
        </div>

        <div>
          <div class="video" id="media-slot" data-org="${esc(o.id)}">${mediaHtml(o)}</div>
          <div class="tabbox">
            <span class="tab">How to join</span>
            <div class="tab-body">
              ${o.recruitmentInfo ? `<p class="recruit-info">${esc(o.recruitmentInfo)}</p>` : ""}
              ${o.recruitment.length ? `<ul class="timeline">
                ${o.recruitment.slice().sort((a, b) => new Date(a.date) - new Date(b.date)).map((r, i) => {
                  const d = daysUntil(r.date);
                  return `<li class="${d < 0 ? "past" : ""}"><strong>${esc(r.label)}</strong><span>${recWhen(r)} · ${d >= 0 ? inDays(d) : "passed"}</span>
                    ${r.location || r.note ? `<span class="rec-meta">${[r.location, r.note].filter(Boolean).map(esc).join(" · ")}</span>` : ""}
                    ${d >= 0 ? `<button type="button" class="linkbtn small" data-ics-rec="${esc(o.id)}|${i}">Add to calendar</button>` : ""}</li>`;
                }).join("")}
              </ul>` : o.recruitmentInfo ? "" : `<p class="empty">Recruitment dates haven't been posted yet. Save this organization and check back.</p>`}
            </div>
          </div>

          <div class="tabbox">
            <span class="tab">Events</span>
            <div class="tab-body">
              ${events.length > 2 ? `<p class="meta scroll-hint">${events.length} upcoming events · scroll for more</p>` : ""}
              ${events.length ? `<ul class="event-list events-scroll" tabindex="0" aria-label="Upcoming events">${events.map((e) => eventItem(e, false)).join("")}</ul>` : `<p class="empty">No recruitment or meet-the-org events posted.</p>`}
            </div>
          </div>
        </div>
      </div>
      ${similarHtml(o)}
      ${mine ? "" : `<p class="leader-hint">Lead this organization? <a href="#/leaders?org=${encodeURIComponent(o.id)}">Sign in to update this page</a></p>`}`;
  }

  // Up to 4 organizations that share the most interests (and category) with this one.
  let DF = null; // how many organizations use each word, to spot distinctive words
  const wordsOf = (x) => new Set(MTDSearch.norm([x.name, x.about, x.mission, x.dayToDay].join(" ")).split(" ").filter((w) => w.length > 3));
  function similarHtml(o) {
    if (!DF) { DF = new Map(); ORGS.forEach((x) => wordsOf(x).forEach((w) => DF.set(w, (DF.get(w) || 0) + 1))); }
    const mineWords = [...wordsOf(o)].filter((w) => DF.get(w) <= 25);
    const mine = new Set(o.interests);
    const picks = ORGS.filter((x) => x.id !== o.id && x.category !== "Intramural Sports")
      .map((x) => {
        const xw = wordsOf(x);
        const shared = mineWords.reduce((n, w) => n + (xw.has(w) ? 1 / Math.log2(1 + DF.get(w)) : 0), 0);
        return { x, s: x.interests.filter((i) => mine.has(i)).length * 1.5 + (x.category === o.category ? 3 : 0) + ((x.colleges || []).some((c) => (o.colleges || []).includes(c)) ? 3 : 0) + shared * 2 + (x.verified ? 0.5 : 0) };
      })
      .filter((r) => r.s >= 3.5)
      .sort((a, b) => b.s - a.s || a.x.name.localeCompare(b.x.name))
      .slice(0, 4);
    if (!picks.length) return "";
    return `<section class="similar" data-reveal><div class="section-head"><h2>You might also like</h2></div>
      <div class="similar-list">${picks.map(({ x }) => `<a class="similar-card" href="#/org/${esc(x.id)}">${logoImg(x)}<span><strong>${esc(x.name)}</strong><small>${esc(orgLabel(x))}</small></span></a>`).join("")}</div></section>`;
  }

  // "Get in touch": the main contact, other student contacts, faculty advisor, and an office to ask when there's no email.
  const ICON = {
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>',
    globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    insta: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" class="fill"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  };
  const avatar = (name, cls = "") => `<span class="avatar ${cls}" aria-hidden="true">${esc(String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join(""))}</span>`;
  const linkKind = (url) => (/instagram\.com/.test(url) ? ["insta", "Instagram"] : /linktr\.ee/.test(url) ? ["link", "Links & socials"] : /facebook|tiktok|twitter|x\.com|groupme|discord/.test(url) ? ["link", "Social media"] : ["globe", "Website"]);

  // "Get in touch": a contact card with the main contact, other student contacts, the faculty advisor and links.
  function contactHtml(o) {
    const c = o.contact || {};
    const subject = encodeURIComponent("Question about " + o.name);
    const others = (o.officers || []).filter((n) => n !== c.name);
    const first = c.name ? esc(c.name.split(" ")[0]) : "";
    let main = "";
    if (c.name || c.email) {
      main = `<div class="contact-main">
        ${c.name ? avatar(c.name) : `<span class="avatar">${ICON.mail}</span>`}
        <div class="contact-who">
          ${c.name ? `<p class="contact-name">${esc(c.name)}</p>` : `<p class="contact-name">${esc(o.name)}</p>`}
          ${c.role ? `<span class="role-pill">${esc(c.role)}</span>` : ""}
          ${c.email ? `<p class="contact-email">${esc(c.email)}</p>` : ""}
        </div>
      </div>
      ${c.email ? `<div class="contact-actions">
        <a class="btn gold icon-btn" href="mailto:${esc(c.email)}?subject=${subject}">${ICON.mail}<span>Email ${first || "the organization"}</span></a>
        <button type="button" class="btn ghost icon-btn" data-copy="${esc(c.email)}">${ICON.copy}<span>Copy email</span></button>
      </div>` : ""}`;
    }
    const rows = [];
    if (others.length) rows.push(`<div class="contact-row"><span class="row-label">${others.length === 1 ? "Also a contact" : "Other student contacts"}</span>
      <div class="chips-people">${others.map((n) => `<span class="person-chip">${avatar(n, "sm")}${esc(n)}</span>`).join("")}</div></div>`);
    if (o.advisor && o.advisor.name && c.role !== "Faculty advisor") rows.push(`<div class="contact-row"><span class="row-label">Faculty advisor</span>
      <div class="advisor">${avatar(o.advisor.name, "sm alt")}<span>${esc(o.advisor.name)}</span>${o.advisor.email ? `<a class="mini-link" href="mailto:${esc(o.advisor.email)}?subject=${subject}" aria-label="Email ${esc(o.advisor.name)}">${ICON.mail}${esc(o.advisor.email)}</a>` : ""}</div></div>`);
    const links = [];
    if (o.social?.url) { const [ic, def] = linkKind(o.social.url); links.push(`<a class="link-btn" href="${esc(o.social.url)}" target="_blank" rel="noopener">${ICON[ic]}<span>${esc(o.social.label || def)}</span><span class="ext" aria-hidden="true">↗</span></a>`); }
    if (links.length) rows.push(`<div class="contact-links">${links.join("")}</div>`);
    let note = "";
    if (!c.email && o.altContact) note = `<p class="contact-note">${ICON.info}<span>No public email for this ${o.category === "Greek Life" ? "chapter" : o.category === "Club Sports" ? "team" : "group"} yet. Questions? Ask the ${esc(o.altContact.label)} at <a href="mailto:${esc(o.altContact.email)}?subject=${subject}">${esc(o.altContact.email)}</a>.</span></p>`;
    else if (!c.email && c.name) note = `<p class="contact-note">${ICON.info}<span>No public email yet. Stop by one of their events to meet them.</span></p>`;
    if (!main && !rows.length && !note) return `<div class="contact-card empty-card"><p class="contact-note">${ICON.info}<span>A leadership contact is coming soon. In the meantime, stop by one of their events.</span></p></div>`;
    return `<div class="contact-card">${main}${note}${rows.join("")}</div>`;
  }

  const toLocal = (iso) => { if (!iso) return ""; const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };

  function viewOrgEdit(o) {
    setChrome(`Editing: ${o.name}`, [["Organizations", "#/"], [o.name, `#/org/${encodeURIComponent(o.id)}`], ["Edit"]]);
    editing = { id: o.id, dirty: false, logo: o.logo || "", org: o, media: { video: undefined }, photos: [], photosChanged: false };
    editing.photosReady = (o.mediaPhotos || o.mediaPhoto ? Media.photos(o.id) : Promise.resolve([])).catch(() => []).then((list) => {
      if (editing && editing.org === o) { editing.photos = list.slice(); renderPhotoList(); refreshMediaPreview(); }
    });
    const c = o.contact || {};
    const events = EVENTS.filter((e) => e.orgId === o.id).sort((a, b) => new Date(a.date) - new Date(b.date));
    const field = (name, label, value, opts = {}) => `
      <label class="ef ${opts.cls || ""}" id="f-${name}">
        <span class="ef-label">${label}${opts.hint ? ` <small>${opts.hint}</small>` : ""}</span>
        ${opts.area
          ? `<textarea name="${name}" rows="${opts.rows || 3}" placeholder="${esc(opts.ph || "")}" ${opts.req ? "required" : ""} data-autogrow>${esc(value || "")}</textarea>`
          : `<input name="${name}" type="${opts.type || "text"}" value="${esc(value || "")}" placeholder="${esc(opts.ph || "")}" ${opts.req ? "required" : ""}>`}
      </label>`;
    return `
      <form id="page-edit" class="page-edit" data-id="${esc(o.id)}" novalidate>
        <div class="edit-bar" role="region" aria-label="Editing controls">
          <div><strong>You're editing this page.</strong> <span class="meta">Students see your changes after you save.</span></div>
          <div class="edit-actions">
            <a class="btn ghost" href="#/org/${esc(o.id)}" data-cancel-edit>Cancel</a>
            <button class="btn" type="submit">Save changes</button>
          </div>
        </div>
        <div id="edit-errors" role="alert"></div>

        <div class="profile-top">
          <div class="logo-edit">
            <span id="logo-preview">${logoImg(o, "logo logo-lg")}</span>
            <label class="linkbtn small file-btn">Change logo<input type="file" accept="image/*" id="logo-file" hidden></label>
            <button type="button" class="linkbtn small" id="logo-remove">Remove</button>
          </div>
          <div class="grow">
            ${field("name", "Organization name", o.name, { req: true, cls: "ef-title" })}
            <div class="ef-row">
              <label class="ef"><span class="ef-label">Category</span>
                <select name="category">${CATEGORIES.map((c2) => `<option ${c2 === o.category ? "selected" : ""}>${esc(c2)}</option>`).join("")}</select></label>
            </div>
            <fieldset class="ef"><legend class="ef-label">Colleges <small>only if your group relates to certain majors</small></legend>
              <div class="chips">${COLLEGES.map((c) => `<label class="chip check-chip"><input type="checkbox" name="colleges" value="${esc(c.name)}" ${(o.colleges || []).includes(c.name) ? "checked" : ""}> ${esc(c.short)}</label>`).join("")}</div>
            </fieldset>
            <fieldset class="ef"><legend class="ef-label">Interests <small>pick up to 5 so students can find you</small></legend>
              <div class="chips">${INTERESTS.map((i) => `<label class="chip check-chip"><input type="checkbox" name="interests" value="${esc(i)}" ${o.interests.includes(i) ? "checked" : ""}> ${esc(i)}</label>`).join("")}</div>
            </fieldset>
          </div>
        </div>

        <div class="profile-grid">
          <div>
            ${field("about", "About", o.about, { area: true, rows: 2, ph: "Who you are, in a sentence or two", hint: "shown first on your page and in search results" })}
            ${field("mission", "Mission", o.mission, { area: true, rows: 3, req: true, ph: "What your organization exists to do" })}
            <div class="section-head"><h2>What being a member looks like</h2></div>
            ${field("dayToDay", "Day-to-day involvement", o.dayToDay, { area: true, rows: 3, ph: "Weekly meetings, events, practices, socials…" })}
            ${field("requirements", "Membership requirements", o.requirements, { ph: "e.g. Open to all majors" })}
            <div class="ef-row">
              ${field("timeCommitment", "Time commitment", o.timeCommitment, { ph: "e.g. 2–3 hours a week" })}
              ${field("dues", "Dues", o.dues, { area: true, rows: 1, ph: "e.g. $20 per semester, or none" })}
            </div>
            <div class="section-head"><h2>Get in touch</h2></div>
            <div class="ef-row">
              ${field("contactName", "Contact name", c.name, { ph: "e.g. Jordan Smith" })}
              ${field("contactRole", "Role", c.role, { ph: "e.g. President" })}
            </div>
            ${field("contactEmail", "Contact email", c.email, { type: "email", ph: "name@dukes.jmu.edu" })}
            <div class="ef-row">
              ${field("socialUrl", "Social media link", o.social?.url, { type: "url", ph: "https://www.instagram.com/…" })}
              ${field("socialLabel", "Link text", o.social?.label, { ph: "e.g. @ourclub on Instagram" })}
            </div>
          </div>

          <div>
            <div class="media-edit" id="f-media">
              <p class="ef-label">Intro video <small>a 1–2 minute intro works best</small></p>
              <div class="video" id="video-preview">${mediaHtml(o, { preview: true })}</div>
              <div class="media-actions">
                <label class="btn small ghost file-btn">⬆ Upload a video<input type="file" accept="video/*" id="video-file" hidden></label>
                <button type="button" class="linkbtn small" id="video-remove" ${o.mediaVideo ? "" : "hidden"}>Remove uploaded video</button>
              </div>
              ${field("videoUrl", "Or paste a video link", o.videoUrl, { type: "url", ph: "YouTube, Vimeo or Google Drive link" })}
              <p class="ef-label">Photos <small>add up to 10; more than one becomes a slideshow. You can crop each one.</small></p>
              <ul class="photo-list" id="photo-list" aria-label="Your photos"><li class="meta">Loading photos…</li></ul>
              <div class="media-actions">
                <label class="btn small ghost file-btn">⬆ Add photos<input type="file" accept="image/*" id="photo-file" multiple hidden></label>
              </div>
            </div>
            <div class="tabbox">
              <span class="tab">How to join</span>
              <div class="tab-body">
                ${field("recruitmentInfo", "How and when you recruit", o.recruitmentInfo, { area: true, rows: 2, ph: "e.g. Spring recruitment, open to all majors. Follow our Instagram for dates." })}
                <p class="ef-label">Key dates <small>optional; students can add them to their calendar</small></p>
                <div id="recruit-rows">${o.recruitment.map((r) => recruitRow(r.label, toLocal(r.date))).join("")}</div>
                <button type="button" class="linkbtn" id="add-recruit">+ Add a date</button>
              </div>
            </div>
          </div>
        </div>
      </form>

      <section class="tabbox" id="events-editor">
        <span class="tab">Your events</span>
        <div class="tab-body">
          <p class="meta">Events are published as soon as you add them.</p>
          <ul class="event-list compact">
            ${events.map((e) => `<li class="event"><div class="event-body"><span class="etype">${esc(e.type)}</span> <strong>${esc(e.title)}</strong><br><span class="meta">${eventWhen(e)} · ${esc(e.location)}</span></div><button type="button" class="btn small ghost" data-del-event="${esc(e.id)}">Remove</button></li>`).join("") || `<li class="empty">No events yet.</li>`}
          </ul>
          ${eventForm(o.id)}
        </div>
      </section>`;
  }

  // Live preview of the video box while editing, using staged uploads before they're saved.
  const staged = new Map();
  const stagedUrl = (blob) => { if (!staged.has(blob)) staged.set(blob, URL.createObjectURL(blob)); return staged.get(blob); };
  async function refreshMediaPreview() {
    if (!editing) return;
    const o = editing.org, m = editing.media;
    const link = $('#page-edit [name="videoUrl"]')?.value.trim() || "";
    const videoSrc = m.video instanceof Blob ? stagedUrl(m.video) : m.video === null ? "" : o.mediaVideo ? await Media.url(`${o.id}:video`) : "";
    if (!editing || editing.org !== o) return;
    const photos = editing.photos.map(stagedUrl);
    $("#video-preview").innerHTML = mediaHtml(o, { videoSrc, photos, link, preview: true });
    $$("#video-preview .carousel").forEach(setupCarousel);
    $("#video-remove").hidden = !videoSrc;
  }
  function renderPhotoList() {
    const box = $("#photo-list");
    if (!box || !editing) return;
    const n = editing.photos.length;
    box.innerHTML = n ? editing.photos.map((b, i) => `
      <li class="photo-item">
        <img src="${esc(stagedUrl(b))}" alt="Photo ${i + 1}">
        ${i === 0 ? `<span class="photo-badge">Cover</span>` : ""}
        <div class="photo-tools">
          <button type="button" data-photo-move="${i}|-1" aria-label="Move photo ${i + 1} earlier" ${i === 0 ? "disabled" : ""}>◀</button>
          <button type="button" data-photo-crop="${i}" aria-label="Crop photo ${i + 1}">✂</button>
          <button type="button" data-photo-move="${i}|1" aria-label="Move photo ${i + 1} later" ${i === n - 1 ? "disabled" : ""}>▶</button>
          <button type="button" data-photo-del="${i}" aria-label="Remove photo ${i + 1}">✕</button>
        </div>
      </li>`).join("") : `<li class="meta">No photos yet.</li>`;
  }
  const recruitRow = (label = "", date = "") => `
    <div class="row recruit-row">
      <input name="rLabel" placeholder="e.g. Interest meeting" value="${esc(label)}" aria-label="What's happening">
      <input name="rDate" type="datetime-local" value="${esc(date)}" aria-label="Date and time">
      <button type="button" class="linkbtn small" data-remove-row aria-label="Remove this date">Remove</button>
    </div>`;

  const eventForm = (orgId) => `
    <form class="event-form" data-org="${esc(orgId)}">
      <p class="ef-label">Add an event</p>
      <div class="ef-row">
        <label class="ef"><span class="ef-label">Type</span><select name="type">${EVENT_TYPES.map((t) => `<option>${esc(t)}</option>`).join("")}</select></label>
        <label class="ef grow"><span class="ef-label">Title</span><input name="title" required placeholder="e.g. Spring Interest Meeting"></label>
      </div>
      <div class="ef-row">
        <label class="ef"><span class="ef-label">Starts</span><input name="date" type="datetime-local" required></label>
        <label class="ef"><span class="ef-label">Ends <small>optional</small></span><input name="end" type="datetime-local"></label>
      </div>
      <label class="ef"><span class="ef-label">Location</span><input name="location" placeholder="e.g. Student Success Center 3201"></label>
      <label class="ef"><span class="ef-label">Description</span><textarea name="description" rows="2" placeholder="What should new students expect?"></textarea></label>
      <button class="btn small" type="submit">Add event</button>
    </form>`;

  function eventItem(e, showHost = true) {
    const o = e.orgId ? orgById(e.orgId) : null;
    const d = new Date(e.date);
    const multi = easternDay(new Date(e.date)) !== easternDay(new Date(evEnd(e)));
    const shown = multi && daysUntil(e.date) < 0 ? new Date() : d;
    return `
      <li class="event">
        <div class="event-date"><span>${shown.toLocaleString(undefined, { timeZone: TZ, month: "short" })}</span><strong>${shown.toLocaleString(undefined, { timeZone: TZ, day: "numeric" })}</strong></div>
        <div class="event-body">
          <span class="etype">${esc(e.type || "Meet the Org")}</span>
          <h3>${esc(e.title)}</h3>
          <p class="meta">${eventWhen(e)}<br>${esc(e.location)}</p>
          ${showHost ? `<p class="meta">Hosted by ${o ? `<a href="#/org/${esc(o.id)}">${esc(o.name)}</a>` : esc(e.host || "a JMU organization")}</p>` : ""}
          ${e.description ? `<p>${esc(e.description)}</p>` : ""}
          <p class="actions-row">
            ${favButton("events", e.id)}
            ${!multi ? `<button type="button" class="linkbtn" data-ics-event="${esc(e.id)}">Add to calendar</button>` : ""}
          </p>
        </div>
      </li>`;
  }

  // ---------- Other student pages ----------
  const evFilter = { type: "" };
  function viewEvents() {
    setChrome("Recruitment & Meet\u00a0the\u00a0Org\u00a0Events", [["Events"]]);
    const upcoming = EVENTS.filter((e) => isUpcoming(e) && (!evFilter.type || e.type === evFilter.type)).sort((a, b) => new Date(a.date) - new Date(b.date));
    return `
      <p class="intro">Recruitment events and open meetings where you can meet current members before you join. Most groups recruit at the start of each semester, so check back in January for more.</p>
      <div class="chips" role="group" aria-label="Filter by event type">
        <button type="button" class="chip ${evFilter.type ? "" : "on"}" data-etype="" aria-pressed="${!evFilter.type}">All</button>
        ${EVENT_TYPES.map((t) => `<button type="button" class="chip ${evFilter.type === t ? "on" : ""}" data-etype="${esc(t)}" aria-pressed="${evFilter.type === t}">${esc(t)}</button>`).join("")}
      </div>
      <h2 class="sr-only">Upcoming events</h2>
      ${upcoming.length ? `<ul class="event-list">${upcoming.map((e) => eventItem(e)).join("")}</ul>` : `<div class="empty-state"><h2>No upcoming events of this type</h2><p>Save organizations you like and we'll remind you when they post dates.</p></div>`}`;
  }

  function viewAbout() {
    setChrome("About Meet the Dukes", [["About"]]);
    return `
      <p class="intro">Meet the Dukes is a virtual student organization fair for JMU's first-year and transfer students, built by a CIS 454 Scrum team. Browse every kind of group in one place, watch leaders introduce their organizations, and find out exactly when and how to join.</p>
      <h2 class="sr-only">How it works</h2>
      <div class="how">
        <div><span class="how-n">1</span><h3>Search or browse</h3><p>Type what you're into, like “soccer” or “premed”, or pick a category.</p></div>
        <div><span class="how-n">2</span><h3>Save what you like</h3><p>Tap ☆ Save and we'll remind you before recruitment dates and events.</p></div>
        <div><span class="how-n">3</span><h3>Show up</h3><p>Go to a meet-the-org event or email a leader with questions.</p></div>
      </div>
      <div class="section-head"><h2>Contact us</h2></div>
      <p>Questions about the site, or need your organization's passcode? Email ${TEAM.filter((t) => t.email).map((t) => `<a href="mailto:${esc(t.email)}">${esc(t.name.split(" ")[0])}</a>`).join(" or ")}.</p>`;
  }

  function viewIntramurals() {
    setChrome("Intramural Sports", [["Intramurals"]]);
    const teams = ORGS.filter((o) => o.category === "Intramural Sports");
    const clubs = ORGS.filter((o) => o.category === "Club Sports").length;
    return `
      <p class="intro">Intramurals are a low-pressure way to stay active and meet people. Put a team together with friends, or sign up as a free agent and get placed on one. Want to compete against other schools? Browse the <a href="#/?c=${encodeURIComponent("Club Sports")}">${clubs} club sports</a>.</p>
      <div class="table-wrap">
      <table class="stack-table">
        <thead><tr><th>Sport</th><th>Season</th><th>Format</th><th>Free agents</th><th>Registration closes</th><th><span class="sr-only">Save</span></th></tr></thead>
        <tbody>
          ${teams.map((t) => {
            const close = t.recruitment[0];
            return `<tr>
              <td><a href="#/org/${esc(t.id)}">${esc(t.name)}</a></td>
              <td data-l="Season">${esc(t.intramural?.season)}</td>
              <td data-l="Format">${esc(t.intramural?.format)}</td>
              <td data-l="Free agents">${t.intramural?.freeAgents ? "Yes" : "No"}</td>
              <td data-l="Registration closes">${close ? fmtDay(close.date) : "To be announced"}</td>
              <td>${favButton("orgs", t.id)}</td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>
      </div>`;
  }

  function getReminders() {
    const items = [];
    state.favorites.events.forEach((id) => {
      const e = EVENTS.find((x) => x.id === id);
      if (e) items.push({ key: "e:" + e.id, date: e.date, text: `${e.title} (${orgById(e.orgId)?.name || e.host || "event"})`, ics: { id: e.id, title: e.title, date: e.date, end: e.end, location: e.location, description: e.description } });
    });
    state.favorites.orgs.forEach((id) => {
      const o = orgById(id);
      o?.recruitment.forEach((r, i) => items.push({ key: `r:${o.id}:${i}`, date: r.date, text: `${o.name}: ${r.label}`, ics: { id: `${o.id}-${i}`, title: `${o.name}: ${r.label}`, date: r.date, location: "", description: o.recruitmentInfo || "" } }));
    });
    return items.filter((r) => { const d = daysUntil(r.date); return d >= 0 && d <= 7; })
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  function viewFavorites() {
    setChrome("My Favorites", [["My Favorites"]]);
    const orgs = state.favorites.orgs.map(orgById).filter(Boolean);
    const events = state.favorites.events.map((id) => EVENTS.find((e) => e.id === id)).filter(Boolean);
    const reminders = getReminders();
    if (!orgs.length && !events.length) {
      return `<div class="empty-state big"><h2>Nothing saved yet</h2><p>Tap <strong>☆ Save</strong> on any organization or event and it shows up here, with reminders before deadlines.</p><p><a class="btn" href="#/">Find organizations</a> <a class="btn ghost" href="#/events">See events</a></p></div>`;
    }
    return `
      <div class="tabbox" style="margin-top:0">
        <span class="tab">Coming up this week</span>
        <div class="tab-body">
          ${reminders.length ? `<ul class="timeline">${reminders.map((r, i) => `<li><strong>${esc(r.text)}</strong><span>${fmtDate(r.date)} · ${inDays(daysUntil(r.date))}</span><button type="button" class="linkbtn small" data-ics-rem="${i}">Add to calendar</button></li>`).join("")}</ul>`
            : `<p class="empty">Nothing in the next 7 days. We'll list deadlines and events from your saved items here.</p>`}
          ${"Notification" in window && Notification.permission !== "granted"
            ? `<p style="margin:12px 0 0"><button type="button" class="btn small ghost" id="enable-notifs">Turn on browser reminders</button></p>` : ""}
        </div>
      </div>
      <div class="section-head"><h2>Saved organizations (${orgs.length})</h2></div>
      <div class="org-list">${orgs.map((o) => orgCard(o)).join("") || `<p class="empty">No saved organizations yet.</p>`}</div>
      <div class="section-head"><h2>Saved events (${events.length})</h2></div>
      ${events.length ? `<ul class="event-list">${events.map((e) => eventItem(e)).join("")}</ul>` : `<p class="empty">No saved events yet.</p>`}`;
  }

  function viewNotFound(msg = "We couldn't find that page.") {
    setChrome("Page Not Found", [["Not found"]]);
    return `<div class="empty-state big"><h2>${esc(msg)}</h2><p><a class="btn" href="#/">Search organizations</a></p></div>`;
  }

  // ---------- Leaders ----------
  const orgOptions = () => `<datalist id="org-names">${ORGS.map((o) => `<option value="${esc(o.name)}"></option>`).join("")}</datalist>`;

  function signInCard({ orgId = "", admin = false, note = "", ret = "" } = {}) {
    const o = orgId ? orgById(orgId) : null;
    return `
      <div class="signin">
        <div class="signin-card">
          <h2>${admin ? "Site admin sign in" : "Leader sign in"}</h2>
          <p class="meta">${note || (admin ? "For the Meet the Dukes team." : "Sign in with your organization's passcode to update your page and post events.")}</p>
          <form id="signin-form" data-admin="${admin ? 1 : ""}" data-return="${esc(ret)}">
            ${admin ? "" : `<label class="ef"><span class="ef-label">Your organization</span>
              <input name="org" list="org-names" required autocomplete="off" placeholder="Start typing your organization's name" value="${esc(o?.name || "")}">${orgOptions()}</label>`}
            <label class="ef"><span class="ef-label">Passcode</span>
              <span class="pass-wrap"><input name="pass" type="password" required autocomplete="current-password" placeholder="e.g. maple-river-42" ${o || admin ? "autofocus" : ""}>
              <button type="button" class="linkbtn small" data-toggle-pass>Show</button></span></label>
            <p id="signin-error" class="error" role="alert"></p>
            <button class="btn wide" type="submit">Sign in</button>
          </form>
          <p class="meta signin-help">${admin
            ? `<a href="#/leaders">Organization leader? Sign in here</a>`
            : `Each organization has its own passcode, given to its president by the Meet the Dukes team. Lost it? Email <a href="mailto:cummintg@dukes.jmu.edu">the Meet the Dukes team</a> for a new one.<br><a href="#/admin">Site admin? Sign in here</a>`}</p>
        </div>
      </div>`;
  }

  function completeness(o) {
    const checks = [
      ["about", "Write a short About", !!o.about],
      ["mission", "Add your mission", !!o.mission],
      ["dayToDay", "Describe what members do", !!o.dayToDay],
      ["requirements", "List membership requirements", !!o.requirements],
      ["timeCommitment", "Add the time commitment", !!o.timeCommitment],
      ["contactEmail", "Add a contact email", !!o.contact?.email],
      ["recruitmentInfo", "Explain how to join", !!(o.recruitmentInfo || o.recruitment.length)],
      ["media", "Add photos", !!(o.mediaPhotos || o.mediaPhoto || o.photo || (o.photos && o.photos.length))],
      ["videoUrl", "Add an intro video", !!(o.videoUrl || o.mediaVideo || o.videoFile)],
      ["socialUrl", "Link your social media", !!o.social?.url],
    ];
    const done = checks.filter((c) => c[2]).length;
    return { checks, pct: Math.round((done / checks.length) * 100) };
  }

  function viewLeaders(params) {
    if (isAdmin()) {
      setChrome("For Leaders", [["For Leaders"]]);
      return `<div class="notice">You're signed in as a site admin, so you can edit any organization's page. Open a page and choose <strong>Edit this page</strong>, or go to <a href="#/admin">Admin</a>.</div>`;
    }
    if (session?.kind !== "leader" || !orgById(session.orgId)) {
      setChrome("For Organization Leaders", [["For Leaders"]]);
      return signInCard({ orgId: params.get("org") || "" });
    }
    const o = orgById(session.orgId);
    setChrome("Leader Dashboard", [["For Leaders"]]);
    const { checks, pct } = completeness(o);
    const upcoming = EVENTS.filter((e) => e.orgId === o.id && isUpcoming(e));
    return `
      <div class="dash-head">
        ${logoImg(o, "logo logo-lg")}
        <div>
          <p class="meta">Signed in as a leader of</p>
          <h2>${esc(o.name)}</h2>
          <p class="actions-row"><a class="btn" href="#/org/${esc(o.id)}?edit=1">✎ Edit your page</a> <a class="btn ghost" href="#/org/${esc(o.id)}">View as a student</a></p>
        </div>
      </div>
      <div class="dash-grid">
        <section class="card">
          <h3>Your page is ${pct}% complete</h3>
          <div class="meter" role="progressbar" aria-label="Page completeness" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
          <ul class="checklist">
            ${checks.map(([f, label, ok]) => `<li class="${ok ? "ok" : ""}">${ok ? "✓" : "○"} ${ok ? esc(label) : `<a href="#/org/${esc(o.id)}?edit=1&focus=${f}">${esc(label)}</a>`}</li>`).join("")}
          </ul>
        </section>
        <section class="card">
          <h3>Upcoming events (${upcoming.length})</h3>
          ${upcoming.length ? `<ul class="plain">${upcoming.map((e) => `<li><strong>${esc(e.title)}</strong><br><span class="meta">${eventWhen(e)}</span></li>`).join("")}</ul>` : `<p class="meta">No upcoming events. Recruitment and meet-the-org events help new students find you.</p>`}
          <p><a class="textlink" href="#/org/${esc(o.id)}?edit=1&focus=events">Add or remove events →</a></p>
        </section>
        <section class="card">
          <h3>Change your passcode</h3>
          <form id="pass-form" class="stack">
            <label class="ef"><span class="ef-label">Current passcode</span><input name="current" type="password" required autocomplete="current-password"></label>
            <label class="ef"><span class="ef-label">New passcode <small>at least 8 characters</small></span><input name="next" type="password" required minlength="8" autocomplete="new-password"></label>
            <label class="ef"><span class="ef-label">Type it again</span><input name="again" type="password" required autocomplete="new-password"></label>
            <p class="error" id="pass-error" role="alert"></p>
            <button class="btn small" type="submit">Update passcode</button>
          </form>
          <p class="meta">Share the new passcode only with your officers.</p>
        </section>
      </div>`;
  }

  // ---------- Admin ----------
  const adminState = { q: "", show: "all", limit: 50 };
  function viewAdmin() {
    setChrome("Site Admin", [["Admin"]]);
    if (!isAdmin()) return signInCard({ admin: true });
    return `
      <p class="intro">Review listings, reset leader passcodes, and flag anything outdated. Students see a notice on flagged pages until a leader updates them or you clear the flag.</p>
      <div class="admin-tools">
        <input id="admin-q" type="search" placeholder="Find an organization…" value="${esc(adminState.q)}" aria-label="Find an organization">
        <select id="admin-show" aria-label="Show">
          ${[["all", "All organizations"], ["flagged", "Flagged"], ["review", "Needs review"], ["contact", "Missing contact"], ["edited", "Edited by leaders"]].map(([v, l]) => `<option value="${v}" ${adminState.show === v ? "selected" : ""}>${l}</option>`).join("")}
        </select>
        <button type="button" class="btn small" id="admin-add">+ Add organization</button>
      </div>
      <div id="admin-table"></div>
      <p class="meta">Passcode changes and edits are saved in this browser until the team adds a shared database.</p>
      <p><button type="button" class="btn small ghost" id="reset-data">Reset demo data</button></p>`;
  }
  function updateAdminTable() {
    const box = $("#admin-table");
    if (!box) return;
    const q = MTDSearch.norm(adminState.q);
    const rows = ORGS.filter((o) => {
      if (q && !MTDSearch.norm(o.name + " " + o.category + " " + (o.owner || "")).includes(q)) return false;
      if (adminState.show === "flagged") return !!state.flags[o.id];
      if (adminState.show === "review") { const r = state.reviewed[o.id]; return !r || daysUntil(r) < -120; }
      if (adminState.show === "contact") return !o.contact?.email;
      if (adminState.show === "edited") return !!state.edits[o.id];
      return true;
    });
    box.innerHTML = `<p class="count">${rows.length} organizations</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Organization</th><th>Team owner</th><th>Missing</th><th>Reviewed</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${rows.slice(0, adminState.limit).map((o) => {
          const rev = state.reviewed[o.id];
          const flag = state.flags[o.id];
          const missing = completeness(o).checks.filter((c) => !c[2] && ["contactEmail", "recruitmentInfo", "videoUrl"].includes(c[0])).map((c) => ({ contactEmail: "contact", recruitmentInfo: "how to join", videoUrl: "video" })[c[0]]);
          return `<tr>
            <td><a href="#/org/${esc(o.id)}">${esc(o.name)}</a>${state.edits[o.id] ? ` <span class="pill">edited</span>` : ""}</td>
            <td>${esc(o.owner || "—")}</td>
            <td>${missing.join(", ") || `<span class="status ok">Complete</span>`}</td>
            <td>${rev ? new Date(rev).toLocaleDateString() : `<span class="status warn">Never</span>`}</td>
            <td>${flag ? `<span class="status warn">Flagged</span><br><small>${esc(flag.reason)}</small>` : `<span class="status ok">OK</span>`}</td>
            <td class="actions">
              <a class="btn small ghost" href="#/org/${esc(o.id)}?edit=1">Edit</a>
              <button type="button" class="btn small ghost" data-review="${esc(o.id)}">Mark reviewed</button>
              ${flag ? `<button type="button" class="btn small ghost" data-unflag="${esc(o.id)}">Clear flag</button>` : `<button type="button" class="btn small ghost" data-flag="${esc(o.id)}">Flag</button>`}
              <button type="button" class="btn small ghost" data-reset-pass="${esc(o.id)}">New passcode</button>
            </td></tr>`;
        }).join("")}</tbody></table></div>
      ${rows.length > adminState.limit ? `<p class="more"><button type="button" class="btn ghost" id="admin-more">Show more</button></p>` : ""}`;
  }

  // ---------- Shell ----------
  const app = $("#app");

  function renderAccount() {
    const box = $("#account");
    if (isAdmin()) box.innerHTML = `<span class="acct">Site admin</span> <a href="#/admin">Admin</a> <button type="button" class="linkbtn light" id="sign-out">Sign out</button>`;
    else if (session?.kind === "leader" && orgById(session.orgId)) box.innerHTML = `<span class="acct" title="${esc(orgById(session.orgId).name)}">${esc(orgById(session.orgId).name)}</span> <a href="#/org/${esc(session.orgId)}">My page</a> <button type="button" class="linkbtn light" id="sign-out">Sign out</button>`;
    else box.innerHTML = `<a href="#/leaders">Leader sign in</a>`;
  }

  // A well-known campus spot behind the title of each page (photos from jmu.edu).
  const SPOTS = {
    wilson: "Wilson Hall and the Quad", quad: "Students on the Quad", urec: "University Recreation Center (UREC)",
    arboretum: "Edith J. Carrier Arboretum", isat: "East Campus and the ISAT building", sunset: "Campus and the mountains at sunset",
    hartman: "College of Business, Hartman and Showker halls", forbes: "Forbes Center for the Performing Arts",
  };
  const PAGE_SPOT = { events: "quad", intramurals: "urec", favorites: "arboretum", leaders: "isat", manage: "isat", admin: "isat", about: "sunset" };
  const COLLEGE_SPOT = {
    "College of Business": "hartman", "College of Visual and Performing Arts": "forbes", "College of Integrated Science and Engineering": "isat",
    "College of Science and Mathematics": "isat", "College of Health and Behavioral Studies": "isat", "College of Arts and Letters": "quad", "College of Education": "quad",
  };
  const CATEGORY_SPOT = { "Club Sports": "urec", "Intramural Sports": "urec", "Health & Wellness": "urec", "Arts, Music & Media": "forbes" };

  function render() {
    const { route, id, params } = parseHash();
    if (editing && !(route === "org" && id === editing.id && params.get("edit"))) editing = null;
    let html;
    switch (route) {
      case "": readFilters(params); html = viewBrowse(); break;
      case "org": html = viewOrg(id, params); break;
      case "events": html = viewEvents(); break;
      case "about": html = viewAbout(); break;
      case "intramurals": html = viewIntramurals(); break;
      case "favorites": html = viewFavorites(); break;
      case "leaders": case "manage": html = viewLeaders(params); break;
      case "admin": html = viewAdmin(); break;
      default: html = viewNotFound();
    }
    app.innerHTML = html;
    if (route === "") updateResults();
    if (route === "admin" && isAdmin()) updateAdminTable();
    if (route === "org" && !editing && orgById(id)) hydrateMedia(orgById(id));
    $$(".carousel").forEach(setupCarousel);
    $$(".events-scroll").forEach((el) => {
      const update = () => {
        const more = el.scrollHeight > el.clientHeight + 4;
        el.classList.toggle("overflowing", more);
        el.classList.toggle("at-end", el.scrollTop + el.clientHeight >= el.scrollHeight - 4);
        const hint = el.parentElement.querySelector(".scroll-hint");
        if (hint) hint.hidden = !more;
      };
      el.addEventListener("scroll", update, { passive: true });
      requestAnimationFrame(update);
    });
    if (editing) {
      refreshMediaPreview();
      $$("[data-autogrow]").forEach(grow);
      const f = params.get("focus");
      if (f === "events") $("#events-editor")?.scrollIntoView();
      else if (f) { const el = $(`[name="${CSS.escape(f)}"]`); if (el) { el.scrollIntoView({ block: "center" }); el.focus(); } }
    }

    $("#page-title").textContent = chrome.title;
    // Lets the stylesheet give each kind of page its own banner.
    document.body.dataset.page = route === "" ? "home" : route === "org" ? (editing ? "edit" : $(".profile-top") ? "org" : "other") : "other";
    $("#page-sub").innerHTML = route === "" ? `<span>${ORGS.length} clubs, teams and chapters.</span> <span>Search for what you love and meet the people who love it too.</span>` : "";
    const spot = (route === "org" ? COLLEGE_SPOT[(orgById(id)?.colleges || [])[0]] || CATEGORY_SPOT[orgById(id)?.category] : PAGE_SPOT[route]) || "wilson";
    document.body.dataset.spot = spot;
    $("#page-spot").textContent = `${SPOTS[spot]}. Photo: JMU`;
    document.title = route === "" ? "Meet the Dukes" : `${chrome.title} | Meet the Dukes`;
    $("#crumbs").innerHTML = [["Meet the Dukes", "#/"], ...chrome.crumbs]
      .map(([label, href], i, all) => (href && i < all.length - 1 ? `<a href="${href}">${esc(label)}</a>` : `<span aria-current="${i === all.length - 1 ? "page" : "false"}">${esc(label)}</span>`))
      .join(" <span aria-hidden=\"true\">›</span> ");
    const navRoute = route === "org" ? "" : route === "manage" ? "leaders" : route;
    $$(".nav a").forEach((a) => {
      const on = a.getAttribute("href") === `#/${navRoute}`;
      a.classList.toggle("active", on);
      on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
    $("#fav-count").textContent = state.favorites.orgs.length + state.favorites.events.length || "";
    const bar = $(".nav"), tab = $(".nav a.active");
    if (bar && tab && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
    renderAccount();
    renderReminderBanner();
    observeReveals();
  }

  function renderReminderBanner() {
    const banner = $("#reminder-banner");
    const due = getReminders().filter((r) => !state.dismissedReminders.includes(r.key) && daysUntil(r.date) <= 3);
    if (!due.length) { banner.hidden = true; return; }
    banner.hidden = false;
    banner.innerHTML = `<strong>Coming up:</strong> ${due.map((r) => `${esc(r.text)}, ${inDays(daysUntil(r.date))}`).join(" · ")}
      <a href="#/favorites">See all</a> <button type="button" class="btn small ghost" id="dismiss-reminders">Dismiss</button>`;
  }

  function notifyDue() {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    getReminders().filter((r) => daysUntil(r.date) <= 1 && !state.dismissedReminders.includes("n:" + r.key)).forEach((r) => {
      new Notification("Meet the Dukes reminder", { body: `${r.text}, ${fmtDate(r.date)}` });
      state.dismissedReminders.push("n:" + r.key);
    });
    save();
  }

  function grow(t) { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; }

  // ---------- Event handling ----------
  let searchTimer;
  document.addEventListener("input", (ev) => {
    const t = ev.target;
    if (t.id === "search") {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => { filters.q = t.value; filters.limit = PAGE; updateResults(); updateSuggest(); }, 90);
      return;
    }
    if (t.id === "admin-q") { adminState.q = t.value; adminState.limit = 50; updateAdminTable(); return; }
    if (t.closest("#page-edit")) {
      editing.dirty = true;
      if (t.matches("[data-autogrow]")) grow(t);
      if (t.name === "videoUrl") { clearTimeout(grow.vt); grow.vt = setTimeout(refreshMediaPreview, 300); }
      if (t.name === "interests") {
        const n = $$('#page-edit input[name="interests"]:checked').length;
        if (n > 5) { t.checked = false; toast("Pick up to 5 interests."); }
      }
    }
  });

  document.addEventListener("keydown", (ev) => {
    const input = $("#search");
    if (ev.key === "/" && input && !ev.target.closest("input, textarea, select")) { ev.preventDefault(); input.focus(); return; }
    if (ev.target.id !== "search") return;
    const box = $("#suggest");
    const opts = $$("#suggest [role=option]");
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      if (box.hidden) { updateSuggest(); return; }
      ev.preventDefault();
      activeSuggest = (activeSuggest + (ev.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length;
      opts.forEach((o, i) => o.classList.toggle("active", i === activeSuggest));
      input.setAttribute("aria-activedescendant", opts[activeSuggest].id);
    } else if (ev.key === "Enter") {
      ev.preventDefault();
      clearTimeout(searchTimer);
      if (filters.q !== input.value) { filters.q = input.value; filters.limit = PAGE; updateResults(); }
      if (!box.hidden && activeSuggest >= 0) chooseSuggest(opts[activeSuggest]);
      else { box.hidden = true; input.setAttribute("aria-expanded", "false"); if (filters.q) $("#results").scrollIntoView({ behavior: smooth(), block: "start" }); }
    } else if (ev.key === "Escape") {
      if (!box.hidden) { box.hidden = true; input.setAttribute("aria-expanded", "false"); }
      else if (input.value) { input.value = ""; filters.q = ""; updateResults(); }
    }
  });

  document.addEventListener("focusin", (ev) => { if (ev.target.id === "search") updateSuggest(); });
  document.addEventListener("mousedown", (ev) => {
    const li = ev.target.closest("#suggest [role=option]");
    if (li) { ev.preventDefault(); chooseSuggest(li); return; }
    if (!ev.target.closest(".searchbox")) { const b = $("#suggest"); if (b) b.hidden = true; }
  });

  document.addEventListener("click", async (ev) => {
    if (ev.target.closest("a.skip")) { ev.preventDefault(); $("#app").focus(); $("#app").scrollIntoView(); return; }
    const t = ev.target.closest("button, a[data-cancel-edit]");
    if (!t) return;

    if (t.matches("[data-cancel-edit]")) {
      if (editing?.dirty && !confirm("Discard your unsaved changes?")) { ev.preventDefault(); return; }
      editing = null;
      return;
    }
    if (t.dataset.fav) {
      const added = toggleFav(t.dataset.fav, t.dataset.id);
      $$(`[data-fav="${t.dataset.fav}"][data-id="${CSS.escape(t.dataset.id)}"]`).forEach((b) => {
        b.classList.toggle("on", added); b.setAttribute("aria-pressed", added);
        b.textContent = added ? "★ Saved" : `☆ ${b.dataset.label || "Save"}`;
        if (added && !reduceMotion()) { b.classList.remove("popping"); void b.offsetWidth; b.classList.add("popping"); }
      });
      $("#fav-count").textContent = state.favorites.orgs.length + state.favorites.events.length || "";
      toast(added ? "Saved to My Favorites." : "Removed from My Favorites.");
      renderReminderBanner();
      if (parseHash().route === "favorites") render();
      return;
    }
    if (t.dataset.q) {
      const input = $("#search");
      if (!input) { location.hash = `#/?q=${encodeURIComponent(t.dataset.q)}`; return; }
      input.value = t.dataset.q; filters.q = t.dataset.q; filters.limit = PAGE; animateFrom = 0; updateResults();
      return;
    }
    if (t.dataset.interest) {
      const i = t.dataset.interest;
      filters.interests.has(i) ? filters.interests.delete(i) : filters.interests.add(i);
      filters.limit = PAGE; animateFrom = 0; updateResults(); return;
    }
    if ("category" in t.dataset) { filters.category = t.dataset.category; filters.limit = PAGE; animateFrom = 0; updateResults(); if (innerWidth < 780) $("#count").scrollIntoView({ block: "start" }); return; }
    if ("college" in t.dataset) { filters.college = t.dataset.college; filters.limit = PAGE; animateFrom = 0; updateResults(); if (innerWidth < 780) $("#count").scrollIntoView({ block: "start" }); return; }
    if (t.id === "show-more") { animateFrom = filters.limit; filters.limit += PAGE * 2; updateResults(); return; }
    if (t.id === "clear-filters" || t.id === "clear-narrow") {
      if (t.id === "clear-filters") { filters.q = ""; const s = $("#search"); if (s) s.value = ""; }
      filters.category = ""; filters.college = ""; filters.interests.clear(); filters.limit = PAGE; animateFrom = 0; updateResults(); return;
    }
    if ("etype" in t.dataset) { evFilter.type = t.dataset.etype; render(); return; }
    if (t.hasAttribute("data-copy-link")) {
      try { await navigator.clipboard.writeText(location.href); toast("Link copied."); } catch { prompt("Copy this link:", location.href); }
      return;
    }
    if (t.dataset.icsEvent) { const e = EVENTS.find((x) => x.id === t.dataset.icsEvent); if (e) downloadIcs(e); return; }
    if (t.dataset.icsRec) {
      const [oid, i] = t.dataset.icsRec.split("|");
      const o = orgById(oid);
      const r = o.recruitment.slice().sort((a, b) => new Date(a.date) - new Date(b.date))[+i];
      downloadIcs({ id: `${oid}-${i}`, title: `${o.name}: ${r.label}`, date: r.date, end: r.end, location: r.location || "", description: [r.note, o.recruitmentInfo].filter(Boolean).join(" ") });
      return;
    }
    if (t.dataset.icsRem) { const r = getReminders()[+t.dataset.icsRem]; if (r) downloadIcs(r.ics); return; }
    if (t.id === "dismiss-reminders") { getReminders().forEach((r) => state.dismissedReminders.push(r.key)); save(); renderReminderBanner(); return; }
    if (t.id === "enable-notifs") { Notification.requestPermission().then(() => { notifyDue(); render(); }); return; }
    if (t.hasAttribute("data-toggle-pass")) {
      const inp = t.parentElement.querySelector("input");
      inp.type = inp.type === "password" ? "text" : "password";
      t.textContent = inp.type === "password" ? "Show" : "Hide";
      return;
    }
    if (t.id === "sign-out") {
      if (editing?.dirty && !confirm("Discard your unsaved changes?")) return;
      editing = null; setSession(null); toast("Signed out."); location.hash = "#/"; render(); return;
    }
    if (t.id === "modal-close") { $("#modal").close?.(); $("#modal").removeAttribute("open"); return; }
    if (t.hasAttribute("data-copy")) {
      const text = t.dataset.copy;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch {
        // Fallback for browsers that block the clipboard API on local files.
        const ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.append(ta); ta.select();
        try { ok = document.execCommand("copy"); } catch { ok = false; }
        ta.remove();
      }
      toast(ok ? `Copied ${text}` : `Copy this: ${text}`);
      return;
    }

    // Editing
    if (t.id === "add-recruit") { $("#recruit-rows").insertAdjacentHTML("beforeend", recruitRow()); $("#recruit-rows .recruit-row:last-child input").focus(); editing.dirty = true; return; }
    if (t.hasAttribute("data-remove-row")) { t.closest(".recruit-row").remove(); editing.dirty = true; return; }
    if (t.id === "video-remove") { editing.media.video = null; editing.dirty = true; refreshMediaPreview(); return; }
    if (t.dataset.photoMove) {
      const [i, d] = t.dataset.photoMove.split("|").map(Number), p = editing.photos;
      [p[i], p[i + d]] = [p[i + d], p[i]];
      editing.photosChanged = editing.dirty = true; renderPhotoList(); refreshMediaPreview(); return;
    }
    if (t.dataset.photoDel) {
      editing.photos.splice(+t.dataset.photoDel, 1);
      editing.photosChanged = editing.dirty = true; renderPhotoList(); refreshMediaPreview(); return;
    }
    if (t.dataset.photoCrop) {
      const i = +t.dataset.photoCrop;
      const b = await cropImage(editing.photos[i], { title: "Adjust this photo" });
      if (b && editing) { editing.photos[i] = b; editing.photosChanged = editing.dirty = true; renderPhotoList(); refreshMediaPreview(); }
      return;
    }
    if (t.classList.contains("car-prev") || t.classList.contains("car-next")) { const c = t.closest(".carousel"); goSlide(c, +c.dataset.index + (t.classList.contains("car-next") ? 1 : -1)); return; }
    if (t.dataset.slide) { goSlide(t.closest(".carousel"), +t.dataset.slide); return; }
    if (t.id === "logo-remove") { editing.logo = ""; editing.dirty = true; $("#logo-preview").innerHTML = logoImg({ name: $('#page-edit [name="name"]').value }, "logo logo-lg"); return; }
    if (t.dataset.delEvent) {
      if (!confirm("Remove this event? Students will no longer see it.")) return;
      const id = t.dataset.delEvent;
      if (state.addedEvents.some((e) => e.id === id)) state.addedEvents = state.addedEvents.filter((e) => e.id !== id);
      else state.removedEvents.push(id);
      save(); rebuild();
      t.closest("li").remove();
      toast("Event removed.");
      return;
    }

    // Admin
    if (t.id === "admin-more") { adminState.limit += 100; updateAdminTable(); return; }
    if (t.dataset.review) { state.reviewed[t.dataset.review] = new Date().toISOString(); save(); updateAdminTable(); toast("Marked as reviewed."); return; }
    if (t.dataset.flag) {
      const reason = prompt("What looks outdated? Students will see this note.", "Recruitment dates or contact may be out of date");
      if (reason) { state.flags[t.dataset.flag] = { reason, date: new Date().toISOString() }; save(); updateAdminTable(); toast("Listing flagged."); }
      return;
    }
    if (t.dataset.unflag) { delete state.flags[t.dataset.unflag]; save(); updateAdminTable(); toast("Flag cleared."); return; }
    if (t.dataset.resetPass) {
      const o = orgById(t.dataset.resetPass);
      if (!confirm(`Create a new passcode for ${o.name}? The old one will stop working.`)) return;
      const p = newPasscode();
      state.passOverrides[o.id] = fingerprint(o.id, p);
      save();
      modal(`<h2>New passcode for ${esc(o.name)}</h2><p>Give this to the organization's president. It's shown only once.</p>
        <p class="passcode">${esc(p)}</p><p><button type="button" class="btn small" data-copy="${esc(p)}">Copy passcode</button></p>`);
      return;
    }
    if (t.id === "admin-add") {
      modal(`<h2>Add an organization</h2>
        <form id="add-org-form" class="stack">
          <label class="ef"><span class="ef-label">Name</span><input name="name" required></label>
          <label class="ef"><span class="ef-label">Category</span><select name="category">${CATEGORIES.map((c) => `<option>${esc(c)}</option>`).join("")}</select></label>
          <button class="btn" type="submit">Create page and passcode</button>
        </form>`);
      return;
    }
    if (t.id === "reset-data" && confirm("Reset all demo data, favorites, flags, edits and passcode changes in this browser?")) {
      try { localStorage.removeItem(KEY); sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
      location.hash = "#/";
      location.reload();
    }
  });

  document.addEventListener("change", async (ev) => {
    const t = ev.target;
    if (t.id === "sort") { filters.sort = t.value; updateResults(); return; }
    if (t.id === "admin-show") { adminState.show = t.value; adminState.limit = 50; updateAdminTable(); return; }
    if (t.id === "video-file" && t.files[0]) {
      const file = t.files[0];
      t.value = "";
      if (!file.type.startsWith("video/")) { toast("Please choose a video file."); return; }
      if (file.size > 300 * 1024 * 1024) { toast("That video is over 300 MB. Try a shorter clip, or paste a YouTube or Google Drive link."); return; }
      editing.media.video = file;
      editing.dirty = true;
      toast("Video ready. Click Save changes to publish it.");
      refreshMediaPreview();
      return;
    }
    if (t.id === "photo-file" && t.files.length) {
      const files = [...t.files].filter((f) => f.type.startsWith("image/"));
      t.value = "";
      await editing.photosReady;
      const room = 10 - editing.photos.length;
      if (room <= 0) { toast("You already have 10 photos. Remove one to add another."); return; }
      if (files.length > room) toast(`Only ${room} more photo${room === 1 ? "" : "s"} fit, so the rest were skipped.`);
      const pick = files.slice(0, room);
      let added = 0;
      for (let i = 0; i < pick.length; i++) {
        if (pick[i].size > 25 * 1024 * 1024) { toast(`${pick[i].name} is over 25 MB, so it was skipped.`); continue; }
        const b = await cropImage(pick[i], { step: pick.length > 1 ? `Photo ${i + 1} of ${pick.length}` : "" });
        if (!b || !editing) continue;
        editing.photos.push(b); added++;
        editing.photosChanged = editing.dirty = true;
        renderPhotoList(); refreshMediaPreview();
      }
      if (added) toast(`${added} photo${added === 1 ? "" : "s"} added. Click Save changes to publish.`);
      return;
    }
    if (t.id === "logo-file" && t.files[0]) {
      const file = t.files[0];
      t.value = "";
      if (!file.type.startsWith("image/")) { toast("Please choose an image file."); return; }
      const b = await cropImage(file, { aspect: 1, outW: 320, title: "Adjust your logo" });
      if (!b || !editing) return;
      editing.logo = await blobToDataUrl(b);
      editing.dirty = true;
      $("#logo-preview").innerHTML = `<img class="logo logo-lg" src="${editing.logo}" alt="">`;
    }
  });

  document.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const f = ev.target;
    const fd = new FormData(f);
    const val = (k) => String(fd.get(k) || "").trim();

    if (f.id === "signin-form") {
      const err = $("#signin-error");
      if (f.dataset.admin) {
        if (!checkPass("admin", val("pass"))) { err.textContent = "That admin passcode isn't right."; return; }
        setSession({ kind: "admin" });
        toast("Signed in as a site admin.");
        if (f.dataset.return) location.hash = f.dataset.return; else render();
        return;
      }
      const name = val("org");
      const o = ORGS.find((x) => x.name.toLowerCase() === name.toLowerCase()) || MTDSearch.search(INDEX, name).results[0]?.org;
      if (!o) { err.textContent = "We couldn't find that organization. Pick it from the list as you type."; return; }
      if (!checkPass(o.id, val("pass"))) { err.textContent = `That passcode doesn't match ${o.name}. Check for typos, or ask a site admin for a new one.`; return; }
      setSession({ kind: "leader", orgId: o.id });
      toast(`Welcome! You can now edit ${o.name}.`);
      const ret = f.dataset.return && f.dataset.return.includes(encodeURIComponent(o.id)) ? f.dataset.return : "#/leaders";
      if (location.hash === ret) render(); else location.hash = ret;
      return;
    }

    if (f.id === "pass-form") {
      const err = $("#pass-error");
      if (!checkPass(session.orgId, val("current"))) { err.textContent = "Your current passcode isn't right."; return; }
      if (val("next").length < 8) { err.textContent = "Use at least 8 characters."; return; }
      if (val("next").toLowerCase() !== val("again").toLowerCase()) { err.textContent = "The new passcodes don't match."; return; }
      state.passOverrides[session.orgId] = fingerprint(session.orgId, val("next"));
      save();
      f.reset(); err.textContent = "";
      toast("Passcode updated. Share it only with your officers.");
      return;
    }

    if (f.id === "add-org-form") {
      const name = val("name");
      if (!name) return;
      let id = slug(name) || "org";
      while (orgById(id)) id += "-2";
      const p = newPasscode();
      state.created.push({ id, owner: "", name, category: fd.get("category"), interests: [], logo: "", about: "", mission: "", dayToDay: "",
        requirements: "", timeCommitment: "", videoUrl: "", contact: { name: "", role: "", email: "" }, recruitment: [] });
      state.passOverrides[id] = fingerprint(id, p);
      save(); rebuild(); DF = null;
      modal(`<h2>${esc(name)} is added</h2><p>Give this passcode to the organization's president so they can fill in their page.</p>
        <p class="passcode">${esc(p)}</p><p><button type="button" class="btn small" data-copy="${esc(p)}">Copy passcode</button> <a class="btn small ghost" href="#/org/${esc(id)}?edit=1" id="modal-close-link">Edit the page now</a></p>`);
      $("#modal-close-link")?.addEventListener("click", () => { $("#modal").close?.(); $("#modal").removeAttribute("open"); });
      updateAdminTable();
      return;
    }

    if (f.classList.contains("event-form")) {
      const orgId = f.dataset.org;
      if (!canEdit(orgId)) return;
      if (!val("title") || !val("date")) { toast("Add a title and start time."); return; }
      const e = {
        id: "ev-" + Date.now(), orgId, type: fd.get("type"), title: val("title"),
        date: new Date(val("date")).toISOString(), end: val("end") ? new Date(val("end")).toISOString() : undefined,
        location: val("location") || "Location to be announced", description: val("description"),
      };
      if (e.end && new Date(e.end) < new Date(e.date)) { toast("The end time is before the start time."); return; }
      state.addedEvents.push(e);
      save(); rebuild();
      const dirty = editing?.dirty;
      if (dirty) {
        f.reset();
        f.closest(".tab-body").querySelector(".event-list").insertAdjacentHTML("beforeend", `<li class="event"><div class="event-body"><span class="etype">${esc(e.type)}</span> <strong>${esc(e.title)}</strong><br><span class="meta">${eventWhen(e)} · ${esc(e.location)}</span></div><button type="button" class="btn small ghost" data-del-event="${esc(e.id)}">Remove</button></li>`);
        f.closest(".tab-body").querySelector(".event-list .empty")?.remove();
      } else render();
      toast("Event added. Students can see it now.");
      return;
    }

    if (f.id === "page-edit") {
      const id = f.dataset.id;
      if (!canEdit(id)) { toast("Your session ended. Sign in again to save."); return; }
      const errors = [];
      const name = val("name"), email = val("contactEmail"), video = val("videoUrl"), social = val("socialUrl");
      if (!name) errors.push(["name", "Add your organization's name."]);
      if (!val("mission") && !val("about")) errors.push(["about", "Add a short About or your mission."]);
      if (email && !validEmail(email)) errors.push(["contactEmail", "That email address doesn't look right."]);
      if (video && !toEmbed(video)) errors.push(["videoUrl", "Use a YouTube, Vimeo or Google Drive link for your video."]);
      if (social && !validUrl(social)) errors.push(["socialUrl", "The social media link should start with https://"]);
      $$(".ef.invalid", f).forEach((x) => x.classList.remove("invalid"));
      if (errors.length) {
        $("#edit-errors").innerHTML = `<div class="notice warn"><strong>Please fix ${errors.length === 1 ? "this" : "these"} before saving:</strong><ul>${errors.map(([, m]) => `<li>${esc(m)}</li>`).join("")}</ul></div>`;
        errors.forEach(([k]) => f.querySelector(`[name="${k}"]`)?.closest(".ef")?.classList.add("invalid"));
        f.querySelector(`[name="${errors[0][0]}"]`)?.focus();
        return;
      }
      const labels = fd.getAll("rLabel"), dates = fd.getAll("rDate");
      const org = orgById(id), m = editing.media;
      const mediaFlags = { mediaVideo: !!org.mediaVideo, mediaPhotos: org.mediaPhotos || (org.mediaPhoto ? 1 : 0), mediaPhoto: false };
      const saveBtn = f.querySelector('.edit-bar button[type="submit"]');
      saveBtn.disabled = true; saveBtn.textContent = "Saving…";
      try {
        if (m.video instanceof Blob) { await Media.put(`${id}:video`, m.video); mediaFlags.mediaVideo = true; }
        else if (m.video === null) { await Media.del(`${id}:video`); mediaFlags.mediaVideo = false; }
        await editing.photosReady;
        if (editing.photosChanged) {
          if (editing.photos.length) await Media.put(`${id}:photos`, editing.photos); else await Media.del(`${id}:photos`);
          await Media.del(`${id}:photo`);
          mediaFlags.mediaPhotos = editing.photos.length;
        }
        Media.forget(id);
      } catch (e) {
        saveBtn.disabled = false; saveBtn.textContent = "Save changes";
        $("#edit-errors").innerHTML = `<div class="notice warn"><strong>Your video or photo couldn't be saved.</strong> This browser may be out of storage or blocking it. Try a smaller file, or paste a YouTube or Google Drive link instead.</div>`;
        return;
      }
      state.edits[id] = {
        ...(state.edits[id] || {}),
        ...mediaFlags,
        name, category: fd.get("category"), colleges: fd.getAll("colleges"), interests: fd.getAll("interests"), logo: editing.logo,
        about: val("about"), mission: val("mission"), dayToDay: val("dayToDay"), requirements: val("requirements"),
        timeCommitment: val("timeCommitment"), dues: val("dues"), videoUrl: video, recruitmentInfo: val("recruitmentInfo"),
        social: social ? { url: social, label: val("socialLabel") } : undefined,
        contact: { name: val("contactName"), role: val("contactRole"), email },
        recruitment: labels.map((l, i) => ({ label: String(l).trim(), date: dates[i] ? new Date(dates[i]).toISOString() : "" })).filter((r) => r.label && r.date),
        updated: new Date().toISOString(),
      };
      delete state.flags[id];
      save(); rebuild(); DF = null;
      editing = null;
      toast("Saved. Your page is updated.");
      location.hash = `#/org/${encodeURIComponent(id)}`;
    }
  });

  // Warn before leaving a page with unsaved edits.
  window.addEventListener("hashchange", () => {
    if (editing?.dirty) {
      const { route, id, params } = parseHash();
      const stillEditing = route === "org" && id === editing.id && params.get("edit");
      if (!stillEditing && !confirm("You have unsaved changes. Leave without saving?")) {
        try { history.replaceState(null, "", lastHash); } catch { location.hash = lastHash; }
        return;
      }
    }
    lastHash = location.hash;
    animateFrom = 0;
    const go = () => { render(); window.scrollTo(0, 0); };
    if (document.startViewTransition && !reduceMotion()) {
      const vt = document.startViewTransition(go);
      // A quick second click cancels the first transition; that's expected, not an error.
      [vt.ready, vt.finished, vt.updateCallbackDone].forEach((p) => p && p.catch(() => {}));
    }
    else {
      go();
      if (!reduceMotion()) { const a = $("#app"); a.classList.remove("page-enter"); void a.offsetWidth; a.classList.add("page-enter"); }
    }
  });
  window.addEventListener("beforeunload", (ev) => { if (editing?.dirty) { ev.preventDefault(); ev.returnValue = ""; } });

  render();
  notifyDue();
})();
