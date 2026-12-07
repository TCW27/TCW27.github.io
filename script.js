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
    people: '<circle cx="12" cy="8" r="3.2"/><path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="4.8" cy="10" r="2.2"/><path d="M1.5 19c0-2.4 1.5-4.3 3.6-4.7"/><circle cx="19.2" cy="10" r="2.2"/><path d="M22.5 19c0-2.4-1.5-4.3-3.6-4.7"/>',
    presentation: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8"/><path d="M7 12.5l3-3 2.5 2.5L17 7.5"/>',
    lightbulb: '<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/><path d="M12 7.5v3M10.5 9h3"/>',
    monitor: '<rect x="2.5" y="4" width="19" height="13" rx="1.5"/><path d="M5.5 11h3l1.5-3 3 6 1.5-3h4"/><path d="M9 21h6M12 17v4"/>',
    redact: '<path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4"/><rect x="8.5" y="9.5" width="7" height="2" rx=".4" fill="currentColor" stroke="none"/><rect x="8.5" y="13.5" width="5" height="2" rx=".4" fill="currentColor" stroke="none"/><path d="M8.5 18.5h7"/>',
    contract: '<path d="M14 2.5H5v19h7"/><path d="M14 2.5l4 4v5"/><path d="M14 2.5v4h4"/><path d="M8 8.5h4M8 12h6"/><path d="M14.5 21.5l.9-3.4 5.2-5.2 2.5 2.5-5.2 5.2z"/>'
  };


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

  function iconSvg(name) {
    if (!ICONS[name]) return null;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("class", "card-icon");
    svg.innerHTML = ICONS[name];
    return svg;
  }

  function whereLine(item) {
    return item.context ? item.use + " · " + item.context : item.use;
  }

  function buildBoard() {
    const darkColors = ["blue", "navy", "deep-steel", "steel", "slate"];
    PORTFOLIO.forEach((item, i) => {
      const color = item.color || "light";
      const card = el("article", "tile " + color + (darkColors.includes(color) ? " dark" : ""));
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
      card.appendChild(el("p", "label", "What it covers"));

      const list = el("ul", "covers");
      item.covers.forEach((c) => list.appendChild(el("li", "", c.name)));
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

    // Stagger order for the entrance animation, in reading order.
    document.querySelectorAll(".board > .tile").forEach((t, i) => t.style.setProperty("--i", i));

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
    frag.appendChild(el("p", "where", whereLine(item) + " · " + item.status + " · " + item.week));
    const h2 = el("h2", "", item.title);
    h2.id = "dlg-title";
    frag.appendChild(h2);

    const grid = el("div", "dlg-grid");
    const main = el("div", "dlg-main");
    const side = el("div", "dlg-side");
    grid.appendChild(main);
    grid.appendChild(side);
    frag.appendChild(grid);

    main.appendChild(el("p", "what", item.summary));

    if (item.riskAngle) {
      const why = el("p", "why");
      why.appendChild(el("b", "", "Why it matters for tech risk"));
      why.appendChild(document.createTextNode(item.riskAngle));
      main.appendChild(why);
    }

    if (item.image) {
      const fig = el("figure");
      const img = el("img");
      img.src = item.image;
      img.alt = item.imageAlt || "";
      fig.appendChild(img);
      main.appendChild(fig);
    }

    side.appendChild(el("p", "label", "What it covers"));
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
        const a = el("a", "", "View artifact");
        a.href = item.link;
        links.appendChild(a);
      }
      if (item.howMadeLink) {
        const b = el("a", item.link ? "secondary" : "", "How this was made");
        b.href = item.howMadeLink;
        links.appendChild(b);
      }
      main.appendChild(links);
    }
    if (!item.link && item.use === "Client Work") {
      main.appendChild(el("p", "note", "Client work: the files stay with the firm, so this card describes the build instead of linking to it."));
    }
    return frag;
  }

  function creativeCard(c) {
    const frag = document.createDocumentFragment();
    frag.appendChild(el("p", "where", "Creative project"));
    const h2 = el("h2", "", c.title);
    h2.id = "dlg-title";
    frag.appendChild(h2);
    frag.appendChild(el("p", "what", c.summary));
    return frag;
  }

  // ---- Details dialog that pops out of the button that opened it ----
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const POP = "cubic-bezier(0.3, 1.25, 0.5, 1)";
  let opener = null;
  let anim = null;

  // Transform that shrinks the open card onto the button's box.
  function toButton(btn) {
    const b = btn.getBoundingClientRect();
    const p = dlg.getBoundingClientRect();
    if (!b.width || !p.width) return null;
    const dx = (b.left + b.width / 2) - (p.left + p.width / 2);
    const dy = (b.top + b.height / 2) - (p.top + p.height / 2);
    const sx = Math.max(b.width / p.width, 0.02);
    const sy = Math.max(b.height / p.height, 0.02);
    return "translate(" + dx + "px," + dy + "px) scale(" + sx + "," + sy + ")";
  }

  // Shrink the card's text until everything fits on screen, so nobody has to scroll.
  function fitPanel() {
    dlg.style.fontSize = "";
    dlg.classList.remove("scrolls");
    let size = parseFloat(getComputedStyle(dlg).fontSize);
    while (dlg.scrollHeight > dlg.clientHeight + 1 && size > 12) {
      size -= 0.5;
      dlg.style.fontSize = size + "px";
    }
    // Last resort on very small screens: allow scrolling rather than unreadable text.
    if (dlg.scrollHeight > dlg.clientHeight + 1) dlg.classList.add("scrolls");
  }

  function openDetails(btn, build) {
    if (anim) { anim.cancel(); anim = null; }
    if (dlg.open) dlg.close();
    body.replaceChildren(build());
    opener = btn;
    dlg.classList.remove("closing");
    dlg.showModal();
    fitPanel();
    dlg.scrollTop = 0;
    closeBtn.focus();
    if (!dlg.animate) return;
    if (reduce.matches) {
      anim = dlg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
      return;
    }
    const from = toButton(btn);
    if (!from) return;
    anim = dlg.animate(
      [{ transform: from, opacity: 0.6, borderRadius: "3px" }, { transform: "none", opacity: 1, borderRadius: "8px" }],
      { duration: 420, easing: POP }
    );
    // Content arrives in reading order just after the card lands.
    const parts = body.querySelectorAll(".where, h2, .dlg-main > *, .dlg-side .label, .full li");
    parts.forEach((node, i) => {
      node.animate(
        [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
        { duration: 260, delay: 140 + i * 28, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" }
      );
    });
    closeBtn.animate([{ opacity: 0, transform: "scale(0.8)" }, { opacity: 1, transform: "none" }], { duration: 220, delay: 200, easing: "ease-out", fill: "backwards" });
  }

  function finishClose() {
    dlg.close();
    dlg.classList.remove("closing");
    if (anim) { anim.cancel(); anim = null; }
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  }

  function closeDetails() {
    if (!dlg.open || dlg.classList.contains("closing")) return;
    if (anim) { anim.cancel(); anim = null; }
    if (!dlg.animate) { finishClose(); return; }
    dlg.classList.add("closing");
    const to = !reduce.matches && opener ? toButton(opener) : null;
    anim = to
      ? dlg.animate([{ transform: "none", opacity: 1 }, { transform: to, opacity: 0 }], { duration: 230, easing: "cubic-bezier(0.5, 0, 0.75, 0)", fill: "forwards" })
      : dlg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" });
    anim.onfinish = finishClose;
  }

  closeBtn.addEventListener("click", closeDetails);
  dlg.addEventListener("cancel", (ev) => { ev.preventDefault(); closeDetails(); });
  dlg.addEventListener("close", () => { dlg.classList.remove("closing"); });
  dlg.addEventListener("click", (ev) => {
    if (ev.target !== dlg) return;
    const r = dlg.getBoundingClientRect();
    if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) closeDetails();
  });

  // ---- Fit the board to one landscape screen ----
  // Finds the largest root font size at which every tile's content fits and the page
  // does not scroll. Summaries drop out only if the type would get too small to read.
  const root = document.documentElement;
  const oneScreen = window.matchMedia("(min-width: 900px) and (min-aspect-ratio: 5/4)");
  // Measures layout with offsetTop/offsetHeight, which ignore the entrance animation's transforms.
  const foot = document.querySelector(".foot");
  const page = document.querySelector(".page");
  function fits() {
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
    return best;
  }
  function fit() {
    document.body.classList.remove("compact");
    if (!oneScreen.matches) { root.style.fontSize = ""; return; }
    if (search(9, 26) < 12.5) {
      document.body.classList.add("compact");
      search(9, 26);
    }
  }
  let timer = null;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => { fit(); if (dlg.open) fitPanel(); }, 80);
  });
  fit();
}
