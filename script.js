// Builds the project tiles and the details cards from portfolio-data.js,
// runs the pop-out details dialog, and fits the board to one screen on wide displays.
{
  const board = document.getElementById("board");
  const skills = document.getElementById("skills");
  const creativeSlot = document.getElementById("creative");
  const count = document.getElementById("count");
  const dlg = document.getElementById("details");
  const body = document.getElementById("dlg-body");
  const closeBtn = document.getElementById("close");

  // Simple line icons drawn for this site (24 x 24, stroke uses the card's text color).
  const ICONS = {
    // Meet the Dukes: an org fair booth with an awning
    people: '<path d="M3.5 9.5L5 4h14l1.5 5.5"/><path d="M3.5 9.5a2.1 2.1 0 0 0 4.25 0a2.1 2.1 0 0 0 4.25 0a2.1 2.1 0 0 0 4.25 0a2.1 2.1 0 0 0 4.25 0"/><path d="M5 11.5v9h14v-9"/><path d="M9.5 20.5v-4.5h5v4.5"/><path d="M12 4V1.8l2.5 1"/>',
    // Teaching AI Judgment: a graduation cap
    presentation: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v4.5c0 1.6 2.7 3.2 6 3.2s6-1.6 6-3.2V11"/><path d="M22 9v5.5"/><circle cx="22" cy="15.8" r=".9" fill="currentColor" stroke="none"/>',
    // Business Runs on AI: a briefcase with an AI spark
    lightbulb: '<rect x="2.5" y="8" width="15" height="12" rx="1.5"/><path d="M7 8V6.2A1.5 1.5 0 0 1 8.5 4.7h3A1.5 1.5 0 0 1 13 6.2V8"/><path d="M2.5 13h15M10 12v2"/><path d="M19.5 1.8l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z"/>',
    // Monitoring Agents: an alert bell with signal waves
    monitor: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4z"/><path d="M10 21a2 2 0 0 0 4 0"/><path d="M2.6 8a9.5 9.5 0 0 1 2.7-4.4M21.4 8a9.5 9.5 0 0 0-2.7-4.4"/>',
    // CPA Redactor: a redacted document with a shield
    redact: '<path d="M13 21.5H5v-19h8.5l3.5 3.5v4"/><path d="M13.5 2.5V6H17"/><rect x="7.5" y="9" width="6.5" height="2" rx=".4" fill="currentColor" stroke="none"/><rect x="7.5" y="13" width="4.5" height="2" rx=".4" fill="currentColor" stroke="none"/><path d="M18.3 12.5l3.7 1.4v2.8c0 2.3-1.6 4-3.7 5-2.1-1-3.7-2.7-3.7-5v-2.8z"/>',
    // Contract Generator: a spreadsheet that becomes a document
    contract: '<rect x="2" y="2.5" width="10" height="9" rx="1"/><path d="M2 5.5h10M2 8.5h10M5.5 2.5v9"/><path d="M14 11.5h5.5l2.5 2.5v7.5h-8z"/><path d="M16 16.5h4M16 19h4"/><path d="M6.5 11.5v4.8a1.5 1.5 0 0 0 1.5 1.5h3.5"/><path d="M10 16l2 1.8-2 1.8"/>'
  };


  // Shades that need light text; every other shade uses dark text.
  const DARK_SHADES = ["navy", "deep-steel", "steel", "slate"];

  if (typeof PORTFOLIO === "undefined" || !Array.isArray(PORTFOLIO)) {
    const msg = document.createElement("p");
    msg.className = "tile";
    msg.textContent = "Project data could not be loaded. Check that portfolio-data.js is in the same folder as index.html.";
    board.insertBefore(msg, skills);
  } else {
    buildBoard();
  }

  // Small helper: make an element with an optional class and text (text is never parsed as HTML).
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function iconSvg(name, className) {
    if (!ICONS[name]) return null;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("class", className || "card-icon");
    svg.innerHTML = ICONS[name];
    return svg;
  }

  function shadeClass(color) {
    const shade = color || "mist";
    return "shade " + shade + (DARK_SHADES.includes(shade) ? " dark" : "");
  }

  // Pop-up header: a band in the project's own shade with the context line, title, and an optional icon.
  function popupHead(where, title, titleId, color, icon) {
    const head = el("div", "p-head " + shadeClass(color || "navy"));
    const text = el("div");
    text.appendChild(el("p", "where", where));
    const h2 = el("h2", "", title);
    h2.id = titleId;
    text.appendChild(h2);
    head.appendChild(text);
    if (icon) head.appendChild(icon);
    return head;
  }

  function whereLine(item) {
    const line = item.context ? item.use + " · " + item.context : item.use;
    return line.replace(/ · /g, "\u00a0· "); // keep the dot with the words before it when the line wraps
  }

  function buildBoard() {
    PORTFOLIO.forEach((item, i) => {
      const card = el("article", "tile " + shadeClass(item.color));
      card.id = item.id;
      const headingId = "t-" + item.id;
      card.setAttribute("aria-labelledby", headingId);

      const top = el("div", "top");
      top.appendChild(el("p", "where", whereLine(item)));
      top.appendChild(el("span", "status " + (item.status === "Ongoing" ? "open" : "built"), item.status));
      card.appendChild(top);

      const h2 = el("h2", "", item.title);
      h2.id = headingId;
      card.appendChild(h2);
      card.appendChild(el("p", "what", item.summary));
      card.appendChild(el("p", "label", item.risk?.topic || "Highlights"));

      const list = el("ul", "covers");
      const highlights = item.highlights || item.covers.map(c => c.name);
      highlights.forEach(point => list.appendChild(el("li", "", point)));
      card.appendChild(list);

      const btn = el("button", "more", "View details");
      btn.type = "button";
      btn.setAttribute("aria-haspopup", "dialog");
      btn.appendChild(el("span", "vh", " on " + item.title));
      const arrow = el("span", "arr", "\u2192");
      arrow.setAttribute("aria-hidden", "true");
      btn.appendChild(arrow);
      btn.addEventListener("click", () => openDetails(btn, () => projectCard(item)));
      const foot = el("div", "card-foot");
      foot.appendChild(btn);
      const icon = iconSvg(item.icon);
      if (icon) foot.appendChild(icon);
      card.appendChild(foot);

      // The whole card opens its details on click; the button stays the keyboard and screen reader control.
      card.classList.add("clickable");
      card.addEventListener("click", (ev) => {
        if (ev.target.closest("a, button") || window.getSelection().toString()) return;
        btn.click();
      });

      board.insertBefore(card, skills);
    });
    if (count) count.textContent = PORTFOLIO.length + " projects";

    if (typeof CREATIVE !== "undefined" && Array.isArray(CREATIVE)) {
      CREATIVE.forEach((c) => {
        const btn = el("button", "link", c.title);
        btn.type = "button";
        btn.setAttribute("aria-haspopup", "dialog");
        btn.addEventListener("click", () => openDetails(btn, () => creativeCard(c)));
        creativeSlot.appendChild(btn);
        creativeSlot.appendChild(document.createTextNode(" "));
      });
    }
  }

  // Contents of a project's details card.
  function projectCard(item) {
    const frag = document.createDocumentFragment();
    frag.appendChild(popupHead(whereLine(item) + " · " + item.status + " · " + item.week, item.title, "dlg-title", item.color));

    const grid = el("div", "p-body dlg-grid");
    const main = el("div", "dlg-main");
    const side = el("div", "dlg-side");
    grid.appendChild(main);
    grid.appendChild(side);
    frag.appendChild(grid);

    main.appendChild(el("p", "what", item.summary));

    if (item.risk) {
      const risk = el("section", "why");
      risk.appendChild(el("h3", "", "Technology risk · " + item.risk.topic));
      const checks = el("dl");
      for (const [label, text] of [
        ["Safeguard", item.risk.safeguard],
        ["Testing and validation", item.risk.evidence]
      ]) {
        checks.appendChild(el("dt", "", label));
        checks.appendChild(el("dd", "", text));
      }
      risk.appendChild(checks);
      main.appendChild(risk);
    }

    if (item.image) {
      const fig = el("figure");
      const img = el("img");
      img.src = item.image;
      img.alt = item.imageAlt || "";
      fig.appendChild(img);
      main.appendChild(fig);
    }

    side.appendChild(el("h3", "label", "Project details"));
    const list = el("ul", "full");
    item.covers.forEach((c) => {
      const li = el("li");
      li.appendChild(el("span", "nm", c.name));
      li.appendChild(el("span", "", c.desc));
      list.appendChild(li);
    });
    side.appendChild(list);

    if (item.tools) {
      const tools = el("p", "tools-line");
      tools.appendChild(el("b", "", "Tools: "));
      tools.appendChild(document.createTextNode(item.tools));
      main.appendChild(tools);
    }

    if (item.link || item.howMadeLink) {
      const links = el("div", "links");
      if (item.link) {
        const v = el("a", "", "View artifact");
        v.href = item.link;
        v.setAttribute("aria-haspopup", "dialog");
        // Opens the artifact inside the site in a viewer pop-up; the link still works as a normal page without JavaScript.
        v.addEventListener("click", (ev) => {
          ev.preventDefault();
          viewer.open(v, () => viewerCard(item));
        });
        links.appendChild(v);
      }
      const b = el("a", item.link ? "secondary" : "", "How this was made");
      b.href = item.howMadeLink;
      b.setAttribute("aria-haspopup", "dialog");
      // Opens as a second pop-up on top of this one; the link still works as a normal page without JavaScript.
      b.addEventListener("click", (ev) => {
        if (typeof HOW_MADE === "undefined" || !HOW_MADE[item.id]) return;
        ev.preventDefault();
        howMade.open(b, () => howMadeCard(item));
      });
      if (item.howMadeLink) links.appendChild(b);
      main.appendChild(links);
    }

    const bigIcon = iconSvg(item.icon, "dlg-icon");
    if (bigIcon) main.appendChild(bigIcon);
    return frag;
  }

  // Contents of the "How this was made" pop-up. HOW_MADE holds this site's own static page content.
  function howMadeCard(item) {
    const hm = HOW_MADE[item.id];
    const frag = document.createDocumentFragment();
    frag.appendChild(popupHead("How this was made \u00b7 " + whereLine(item), item.title, "hm-title", item.color, iconSvg(item.icon, "hm-icon")));
    const text = el("div", "p-body");
    if (hm.lede) text.appendChild(el("p", "hm-lede", hm.lede));
    const cols = el("div", "hm-cols");
    cols.innerHTML = hm.html;
    text.appendChild(cols);
    frag.appendChild(text);
    return frag;
  }

  // Contents of the artifact viewer: the artifact shown in a frame, plus a plain link as a fallback.
  function viewerCard(item) {
    const frag = document.createDocumentFragment();
    frag.appendChild(popupHead(item.kicker || "Artifact \u00b7 " + whereLine(item), item.title, "vw-title", item.color));
    if (Array.isArray(item.preview) && item.preview.length) {
      // PDF artifacts: show their pages as images so they display in every browser, phones included.
      const pages = el("div", "vw-frame vw-pages");
      pages.tabIndex = 0;
      pages.setAttribute("role", "region");
      pages.setAttribute("aria-label", "Pages of the artifact for " + item.title);
      item.preview.forEach((src, i) => {
        const img = el("img");
        img.src = src;
        img.alt = "Page " + (i + 1) + " of " + item.preview.length;
        img.loading = i < 2 ? "eager" : "lazy";
        pages.appendChild(img);
      });
      frag.appendChild(pages);
    } else {
      const frame = el("iframe", "vw-frame");
      frame.src = item.link;
      frame.title = "Artifact for " + item.title;
      frag.appendChild(frame);
    }
    return frag;
  }

  function creativeCard(c) {
    const frag = document.createDocumentFragment();
    frag.appendChild(popupHead("Creative project", c.title, "dlg-title"));
    const text = el("div", "p-body");
    text.appendChild(el("p", "what", c.summary));
    frag.appendChild(text);
    return frag;
  }

  // ---- Pop-ups that grow out of the button that opened them ----
  // One factory drives both the project details card and the "How this was made" card stacked on top of it.
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const POP = "cubic-bezier(0.3, 1.25, 0.5, 1)";

  function makePopup(dialog, content, closeButton, partsSelector) {
    let opener = null;
    let anim = null;

    // Transform that shrinks the open card onto the button's box.
    function toButton(btn) {
      const b = btn.getBoundingClientRect();
      const p = dialog.getBoundingClientRect();
      if (!b.width || !p.width) return null;
      const dx = (b.left + b.width / 2) - (p.left + p.width / 2);
      const dy = (b.top + b.height / 2) - (p.top + p.height / 2);
      const sx = Math.max(b.width / p.width, 0.02);
      const sy = Math.max(b.height / p.height, 0.02);
      return "translate(" + dx + "px," + dy + "px) scale(" + sx + "," + sy + ")";
    }

    // Shrink the card's text until everything fits on screen, so nobody has to scroll.
    function fit() {
      dialog.style.fontSize = "";
      dialog.classList.remove("scrolls");
      let size = parseFloat(getComputedStyle(dialog).fontSize);
      const minSize = window.matchMedia("(max-width: 760px)").matches ? 16 : 12;
      while (dialog.scrollHeight > dialog.clientHeight + 1 && size > minSize) {
        size -= 0.5;
        dialog.style.fontSize = size + "px";
      }
      // Last resort on very small screens: allow scrolling rather than unreadable text.
      if (dialog.scrollHeight > dialog.clientHeight + 1) dialog.classList.add("scrolls");
      // On phones the body scrolls under a fixed header, so let keyboard users focus it.
      const part = content.querySelector(".p-body");
      if (part) {
        if (part.scrollHeight > part.clientHeight + 1) part.tabIndex = 0;
        else part.removeAttribute("tabindex");
      }
    }

    function open(btn, build) {
      if (anim) { anim.cancel(); anim = null; }
      if (dialog.open) dialog.close();
      content.replaceChildren(build());
      opener = btn;
      dialog.classList.remove("closing");
      dialog.showModal();
      fit();
      dialog.scrollTop = 0;
      closeButton.focus();
      if (!dialog.animate) return;
      if (reduce.matches) {
        anim = dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
        return;
      }
      const from = toButton(btn);
      if (!from) return;
      anim = dialog.animate(
        [{ transform: from, opacity: 0.6, borderRadius: "6px" }, { transform: "none", opacity: 1, borderRadius: "14px" }],
        { duration: 420, easing: POP }
      );
      // Content arrives in reading order just after the card lands.
      content.querySelectorAll(partsSelector).forEach((node, i) => {
        node.animate(
          [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
          { duration: 260, delay: 140 + Math.min(i, 16) * 28, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" }
        );
      });
      closeButton.animate([{ opacity: 0, transform: "scale(0.8)" }, { opacity: 1, transform: "none" }], { duration: 220, delay: 200, easing: "ease-out", fill: "backwards" });
    }

    function finishClose() {
      dialog.close();
      dialog.classList.remove("closing");
      if (anim) { anim.cancel(); anim = null; }
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    }

    function close() {
      if (!dialog.open || dialog.classList.contains("closing")) return;
      if (anim) { anim.cancel(); anim = null; }
      if (!dialog.animate) { finishClose(); return; }
      dialog.classList.add("closing");
      const to = !reduce.matches && opener ? toButton(opener) : null;
      anim = to
        ? dialog.animate([{ transform: "none", opacity: 1 }, { transform: to, opacity: 0 }], { duration: 230, easing: "cubic-bezier(0.5, 0, 0.75, 0)", fill: "forwards" })
        : dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" });
      anim.onfinish = finishClose;
    }

    closeButton.addEventListener("click", close);
    dialog.addEventListener("cancel", (ev) => { ev.preventDefault(); close(); });
    dialog.addEventListener("close", () => { dialog.classList.remove("closing"); });
    dialog.addEventListener("click", (ev) => {
      if (ev.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) close();
    });

    return { open, close, fit, isOpen: () => dialog.open };
  }

  const details = makePopup(dlg, body, closeBtn, ".where, h2, .dlg-main > *, .dlg-side .label, .full li");
  const howMade = makePopup(
    document.getElementById("howmade"),
    document.getElementById("hm-body"),
    document.getElementById("hm-close"),
    ".where, h2, .hm-lede, .hm-cols > *"
  );
  const viewer = makePopup(
    document.getElementById("viewer"),
    document.getElementById("vw-body"),
    document.getElementById("vw-close"),
    ".where, h2, .vw-frame"
  );
  function openDetails(btn, build) { details.open(btn, build); }

  // Both footer PDFs use the page viewer, with direct links for printing or saving.
  const footerDocs = [
    { id: "resume", kicker: "Tallon Cummings-Watson", title: "Résumé" },
    { id: "takeaways", kicker: "Reflection", title: "Three Key Takeaways" }
  ];
  for (const doc of footerDocs) {
    const link = document.querySelector(`.documents a[href="${doc.id}.pdf"]`);
    if (!link) continue;
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      viewer.open(link, () => {
        const card = viewerCard({
          ...doc,
          preview: [`artifacts/previews/${doc.id}/page-1.jpg`]
        });
        const pdf = el("a", "vw-open", "Open original PDF");
        pdf.href = link.href;
        pdf.target = "_blank";
        pdf.rel = "noopener noreferrer";
        card.appendChild(pdf);
        return card;
      });
    });
  }

  // ---- Fit the board to one landscape screen ----
  // Finds the largest root font size at which every tile's content fits and the page
  // does not scroll. Summaries drop out only if the type would get too small to read.
  const root = document.documentElement;
  const oneScreen = window.matchMedia("(min-width: 900px) and (min-aspect-ratio: 5/4)");
  // Measures layout with offsetTop/offsetHeight, which ignore the entrance animation's transforms.
  const foot = document.querySelector(".foot");
  const page = document.querySelector(".page");
  // Give the label row, title, and summary the same height across a board row, so every line of cards lines up.
  function equalizeRows() {
    const cards = Array.from(document.querySelectorAll("article.tile"));
    const parts = [".top", "h2", ".what"];
    cards.forEach((c) => parts.forEach((p) => { c.querySelector(p).style.minHeight = ""; }));
    if (!oneScreen.matches) return;
    const rows = new Map();
    cards.forEach((c) => {
      const key = Math.round(c.offsetTop);
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key).push(c);
    });
    rows.forEach((group) => parts.forEach((p) => {
      const nodes = group.map((c) => c.querySelector(p));
      const h = Math.max(...nodes.map((n) => n.offsetHeight));
      nodes.forEach((n) => { n.style.minHeight = h + "px"; });
    }));
  }

  function fits() {
    equalizeRows();
    const padBottom = parseFloat(getComputedStyle(page).paddingBottom) || 0;
    if (foot.offsetTop + foot.offsetHeight + padBottom > window.innerHeight + 1) return false;
    return Array.from(document.querySelectorAll(".tile")).every((t) => {
      if (t.scrollHeight > t.clientHeight) return false;
      // The last item (the "View details" link) must end above the card's bottom padding, so every card has room
      // for it to sit on the same bottom line.
      const last = t.lastElementChild;
      if (!last) return true;
      const cs = getComputedStyle(t);
      const inner = t.getBoundingClientRect().bottom - (parseFloat(cs.paddingBottom) || 0) - (parseFloat(cs.borderBottomWidth) || 0);
      return last.getBoundingClientRect().bottom <= inner + 0.1;
    });
  }
  function search(lo, hi) {
    let best = lo;
    for (let k = 0; k < 14; k++) {
      const mid = (lo + hi) / 2;
      root.style.fontSize = mid + "px";
      if (fits()) { best = mid; lo = mid; } else { hi = mid; }
    }
    root.style.fontSize = best + "px";
    equalizeRows(); // the last size tried is not always the one chosen, so measure the rows again
    return best;
  }
  function fit() {
    document.body.classList.remove("compact");
    if (!oneScreen.matches) { root.style.fontSize = ""; equalizeRows(); placePortrait(); return; }
    if (search(9, 26) < 12.5) {
      document.body.classList.add("compact");
      search(9, 26);
    }
    placePortrait();
  }

  // Use the largest portrait that fits in the info card's empty corner without covering any text; hide it if none fits.
  function placePortrait() {
    const img = document.querySelector(".headshot");
    if (!img) return;
    img.classList.remove("is-hidden");
    img.style.width = img.style.height = "";
    img.closest(".title-tile").style.removeProperty("--id-scale");
    if (!oneScreen.matches) return;
    const card = img.closest(".title-tile");
    const texts = Array.from(card.querySelectorAll("h1, p, li"));
    const overlaps = () => {
      const r = img.getBoundingClientRect();
      return texts.some((t) => {
        // Measure the text itself, not the full width of its block.
        const range = document.createRange();
        range.selectNodeContents(t);
        return Array.from(range.getClientRects()).some((q) =>
          q.right > r.left - 6 && q.left < r.right + 6 && q.bottom > r.top - 6 && q.top < r.bottom + 6);
      });
    };
    // Try a large portrait first, stepping the card text down a little to make room; then smaller portraits.
    for (const sizes of [[8.2, 7.4, 6.4], [5.6, 4.8, 4]]) {
      for (const scale of [1, 0.97, 0.94]) {
        card.style.setProperty("--id-scale", scale);
        for (const size of sizes) {
          img.style.width = img.style.height = size + "rem";
          if (!overlaps()) return;
        }
      }
    }
    card.style.setProperty("--id-scale", 1);
    img.classList.add("is-hidden");
  }
  let timer = null;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => { fit(); if (details.isOpen()) details.fit(); if (howMade.isOpen()) howMade.fit(); if (viewer.isOpen()) viewer.fit(); }, 80);
  });
  fit();
}
