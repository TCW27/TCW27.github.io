// The only file that holds project content. script.js builds the board and the details cards from it.
// Add a project by copying one entry and adding it to the array.
// Fields:
//   id, week, title, use ("Client Work", "CIS 498 AI for Business", "School", or "Personal Use"),
//   context (shown after use), status ("Built", "Completed", or "Ongoing"), color (dark: "deep-steel", "steel", "slate"; light: "sky", "mist", "fog"),
//   summary (40 words max), image (file in images/), imageAlt, link (file in artifacts/),
//   howMadeLink (file in how-made/), tools, riskAngle (one line on why it matters for tech risk work),
//   covers (list of { name, desc } shown in the details card), icon (one of the names in ICONS in script.js).
// image, link, and howMadeLink are optional. Leave them as "" to hide them.

const PORTFOLIO = [
  {
    id: "meet-the-dukes",
    icon: "people",
    week: "Fall 2026",
    title: "Meet the Dukes: Virtual Org Fair",
    use: "School",
    context: "Team project \u00b7 Product Owner",
    status: "Ongoing",
    color: "steel",
    summary: "A virtual student org fair website that helps first-year and transfer students find their place at JMU, with all 487 real student organizations. I led the eight-person team as Product Owner.",
    image: "",
    imageAlt: "",
    link: "",
    howMadeLink: "how-made/meet-the-dukes.html",
    tools: "HTML, CSS, JavaScript, Claude, GitHub",
    riskAngle: "Access control and data quality built in: each club edits only its own page, and an admin flags outdated listings so 487 profiles stay accurate.",
    covers: [
      { name: "Product ownership", desc: "Ran the backlog and sprint reviews; 11 of 14 stories Done by Sprint 2." },
      { name: "Real data at scale", desc: "Grew from 4 sample profiles to all 487 JMU organizations in 12 categories." },
      { name: "Forgiving search", desc: "Ranked results that handle typos and nicknames like \"sigep\" and \"premed\"." },
      { name: "Saves and reminders", desc: "Favorites, a 7-day list, and a banner 3 days before a deadline." },
      { name: "Leader and admin access", desc: "Clubs edit only their own page by passcode; admins review listings." },
      { name: "Honest status", desc: "Videos, contacts, and intramurals reported as partly done; $0 budget." }
    ]
  },
  {
    id: "teaching-ai-judgment",
    icon: "presentation",
    week: "Fall 2026",
    title: "Teaching AI Judgment",
    use: "School",
    context: "JMU School of Accounting and Madison Consulting Club",
    status: "Ongoing",
    color: "sky",
    summary: "Research with the School of Accounting on AI in the accounting major, and lessons I taught on prompting for checkable work, verifying AI output, loop engineering, and navigating AI in recruiting.",
    image: "",
    imageAlt: "",
    link: "",
    howMadeLink: "how-made/teaching-ai-judgment.html",
    tools: "Claude, ChatGPT, PowerPoint, Google Forms",
    riskAngle: "Teaches future professionals to treat verification as a documented step and to keep client data out of unapproved tools.",
    covers: [
      { name: "How AI works", desc: "Prediction, tokens, context windows, and when to turn on web search." },
      { name: "Six-part prompt", desc: "Role, audience, task, constraints, format, and success criteria." },
      { name: "Loop engineering", desc: "How a loop differs from an agent and why it needs a stop condition." },
      { name: "Verification and privacy", desc: "Recompute figures, open citations, and delete client data instead of covering it." },
      { name: "AI in recruiting", desc: "Ran MCC's session on what résumé scanners miss and using AI without inventing facts." },
      { name: "Measured results", desc: "Before-and-after self-ratings; 27 students rated the Nov. 30 lesson 8.0/10." }
    ]
  },
  {
    id: "business-runs-on-ai",
    icon: "lightbulb",
    week: "Fall 2026",
    title: "Business Runs on AI",
    use: "School",
    context: "JMU College of Business student-led AI initiative",
    status: "Completed",
    color: "slate",
    summary: "A student-led initiative that taught College of Business students practical AI skills. I helped organize the orientation and developed materials for the follow-up workshops.",
    image: "",
    imageAlt: "",
    link: "",
    howMadeLink: "how-made/business-runs-on-ai.html",
    tools: "Claude",
    riskAngle: "Built AI literacy at scale, with source checking and catching flawed AI advice built into every activity.",
    covers: [
      { name: "Reach", desc: "74 registrations plus walk-ons at the first orientation." },
      { name: "Prompt refinement", desc: "Students add context, a task, sources, and output expectations." },
      { name: "Catching flawed AI advice", desc: "A coffee-shop case with a flawed AI recommendation to catch." },
      { name: "Source checking", desc: "SIFT built in so students investigate claims." },
      { name: "AI and careers", desc: "Activities tied to students' majors and careers." },
      { name: "Facilitation", desc: "Worksheets, facilitator guidance, and MCC volunteers." }
    ]
  },
  {
    id: "scheduled-monitoring-agents",
    icon: "monitor",
    week: "Fall 2026",
    title: "Scheduled Monitoring Agents",
    use: "CIS 498 AI for Business",
    context: "",
    status: "Built",
    color: "mist",
    summary: "Two Cowork scheduled tasks for a CPA firm: a daily security-patch alert tracker, then a rate tracker that hands escalations to an agent that drafts memos for human approval.",
    image: "",
    imageAlt: "",
    link: "",
    howMadeLink: "how-made/monitoring-agents.html",
    tools: "Claude, Cowork scheduled tasks, Python, AgentMail",
    riskAngle: "Continuous monitoring with segregation of duties: the agent drafts, a named approver signs off, and every notice is logged.",
    covers: [
      { name: "Scheduled tasks", desc: "Daily Cowork runs email a one-page PDF summary." },
      { name: "Official sources only", desc: "Microsoft MSRC, Apple, Adobe, Treasury, and New York Fed data." },
      { name: "Script-made decisions", desc: "Python applies the rules so results repeat; test mode uses fixtures." },
      { name: "Decision-based triggers", desc: "Escalates on a 5 bp move at or above a target tied to a firm decision." },
      { name: "Approval gate", desc: "Draft memos need an APPROVE reply; one reminder after 24 hours." },
      { name: "Silent-failure checks", desc: "Caught ignored API filters and stale SOFR data; mismatches now fail." }
    ]
  },
  {
    id: "cpa-redactor",
    icon: "redact",
    week: "Fall 2026",
    title: "CPA Document Redactor",
    use: "Client Work",
    context: "AI Advisor role",
    status: "Built",
    color: "deep-steel",
    summary: "A local program that finds and permanently redacts names, SSNs, bank information, and addresses in client PDFs, so the firm can use AI on client documents safely. PDF in, PDF out.",
    image: "",
    imageAlt: "",
    link: "",
    howMadeLink: "how-made/cpa-redactor.html",
    tools: "Claude",
    riskAngle: "A data-protection control that lets a CPA firm adopt AI without sending client PII to a model.",
    covers: [
      { name: "AI-assisted app development", desc: "Claude wrote much of the Windows app code; I decided its look, features, and accessibility." },
      { name: "Privacy by design", desc: "Text is removed, not covered, so AI can't read it. A black box over a PDF isn't enough." },
      { name: "Human review", desc: "An approve/reject screen appears only for flagged files." },
      { name: "Handwriting rules", desc: "Signatures are always redacted; other handwriting is flagged." },
      { name: "Re-identification risk", desc: "Warns when leftover details could still point to a client." },
      { name: "Measured accuracy", desc: "Tested against a labeled set of fake data and tracked over time." }
    ]
  },
  {
    id: "contract-generator",
    icon: "contract",
    week: "Summer 2026",
    title: "Contract Generator",
    use: "Client Work",
    context: "Internship",
    status: "Built",
    color: "fog",
    summary: "An Excel VBA system that turns one workbook into a client package: three Word contracts, a renewal agreement, and a client PowerPoint deck.",
    image: "",
    imageAlt: "",
    link: "",
    howMadeLink: "how-made/contract-generator.html",
    tools: "Claude, Excel VBA, Python",
    riskAngle: "Automates a repetitive client document process and adds a check that stops incomplete contracts from going out.",
    covers: [
      { name: "AI-assisted development", desc: "Built the macros with Claude; tested each change in a Python simulation first." },
      { name: "Token templates", desc: "Word and PowerPoint templates filled from one workbook." },
      { name: "Unfilled-token guard", desc: "Warns before saving if any placeholder is still empty." },
      { name: "Bug fixes", desc: "Fixed dropped tax-form codes like 1040 and unfilled deck placeholders." },
      { name: "Data handling", desc: "Label-based dates, name cleanup, and references that survive new rows." },
      { name: "Documentation", desc: "Includes a full setup guide." }
    ]
  }
];

// Creative projects shown in the footer.
const CREATIVE = [
  { id: "jmu-village", title: "JMU Village 3D model", summary: "A modular, 3D-printable model of JMU's Village for Residence Life, designed around printer limits with magnetic connections, reusable trees, and hall signs, and corrected again and again against reference material." },
  { id: "mcc-brand", title: "MCC brand design", summary: "Shirt graphics, business cards, recruitment flyers, and presentation design for MCC, held to a purple, yellow, and white palette and accurate JMU architecture." }
];

// "How this was made" pop-up content, copied from the pages in how-made/ (keep the two in sync).
const HOW_MADE = {
  "cpa-redactor": {
    "lede": "A local Windows program that permanently redacts client PII in PDFs so the firm can use AI on client documents safely.",
    "html": "<h3>The problem</h3>\n<p>The firm wanted to use AI on client documents, but tax and accounting files are full of names, Social Security numbers, bank information, and addresses. Sending those to a model is a data-protection risk. The tool had to remove that information before any AI ever saw the file, and it had to run locally.</p>\n<h3>How I built it</h3>\n<ol><li>Defined what counts as sensitive: names, SSNs, bank information, and addresses, with separate rules for signatures and handwriting.</li><li>Worked with Claude on the large amount of code a Windows desktop app needs, while I made the decisions on appearance, functionality, and accessibility.</li><li>Made redaction permanent: the text is removed from the PDF, not covered with a box, so it cannot be recovered or read by a model.</li><li>Designed an approve/reject review screen that appears only for files the program flags, so a person checks the uncertain cases without reviewing every page.</li><li>Added a re-identification warning for rare combinations of leftover details that could still point to a client.</li></ol>\n<h3>How I checked it</h3>\n<ul><li>Accuracy is measured against a labeled test set built from fake data, never real client files, and tracked over time.</li><li>Signatures are always redacted; other handwriting is flagged for a person to decide.</li></ul>\n<h3>What this shows</h3>\n<p>Privacy has to be designed into the workflow. A redaction that only looks right on screen is a control that fails silently, which is exactly the kind of gap tech risk work is meant to catch.</p>\n<h3>Note on files</h3>\n<p>This is client work, so the program and its files stay with the firm.</p>"
  },
  "contract-generator": {
    "lede": "An Excel VBA system that turns one workbook into a complete client package.",
    "html": "<h3>The problem</h3>\n<p>Each client package meant three Word contracts, a renewal agreement, and a PowerPoint deck built by hand from the same client data. Retyping the same details across five documents invites errors.</p>\n<h3>How I built it</h3>\n<ol><li>Set up Word and PowerPoint templates with {{TOKEN}} placeholders that macros fill from a single workbook.</li><li>Built and debugged the macros with Claude.</li><li>Before changing the VBA, tested each change in a Python simulation that ran against the real workbook.</li><li>Added label-based date extraction, name normalization, and cell references that still work when rows are inserted.</li><li>Wrote a full setup guide so someone else can run and maintain it.</li></ol>\n<h3>How I checked it</h3>\n<ul><li>An unfilled-token guard warns before saving if any placeholder is still empty.</li><li>Fixed a renewal bug that dropped numeric tax-form codes such as 1040.</li><li>Fixed a token mismatch that had let deck placeholders go out unfilled.</li></ul>\n<h3>What this shows</h3>\n<p>Automation is only as good as its input checks. The guard against unfilled placeholders turns a silent error into a visible one before anything reaches a client.</p>\n<h3>Note on files</h3>\n<p>This is client work, so the workbook and templates stay with the firm.</p>"
  },
  "meet-the-dukes": {
    "lede": "A virtual student org fair website that helps new JMU students find clubs, Greek life, club sports, and intramurals.",
    "html": "<h3>The problem</h3>\n<p>New and transfer students struggle to find where they fit at JMU. The official directory is a long list with no videos, leader contacts sit behind a login, and clubs actually announce recruitment on Instagram and GroupMe.</p>\n<h3>My role</h3>\n<p>Product Owner for an eight-person Scrum team: I owned the backlog, ran sprint reviews, reported Done and Not Done, tracked market changes, and forecast releases. I also built the profile template every organization page follows.</p>\n<h3>What we built</h3>\n<ul><li>All 487 real organizations in 12 categories, loaded 24 at a time.</li><li>Search that handles typos and nicknames, plus category and interest filters.</li><li>Profiles with mission, member experience, time commitment, dues, and recruitment details.</li><li>Favorites, a 7-day list, and a banner 3 days before a saved deadline.</li><li>Passcode sign-in so each club edits only its own page, and an admin view to flag outdated listings.</li></ul>\n<h3>How we ran it</h3>\n<ul><li>14 user stories in a product backlog; 11 Done by the Sprint 2 review.</li><li>Honest status: videos, contacts, and intramurals stayed \"partly done\" until the content existed.</li><li>The class voted on Sprint 3 priorities, and the votes went back into the backlog.</li><li>$0 budget: plain HTML, CSS, and JavaScript on GitHub Pages.</li></ul>\n<h3>Problems we solved</h3>\n<ul><li>Leader contacts sit behind a login, so the team collected and verified them by hand.</li><li>Each group's own description was trimmed automatically, and the top 60 were edited by hand.</li><li>Two versions of the site existed; we kept the better search and merged toward one.</li></ul>\n<h3>What's next</h3>\n<p>A pilot with real students before spring recruitment in January 2027.</p>"
  },
  "scheduled-monitoring-agents": {
    "lede": "Two Cowork scheduled tasks for a CPA firm, the second reusing and extending the first.",
    "html": "<h3>The problem</h3>\n<p>An IT team needs to know when a critical patch lands for the systems it supports, and a finance committee needs to know when a rate crosses a level that changes a real decision. Both are monitoring jobs that run every day and should only interrupt people when something matters.</p>\n<h3>How I built it</h3>\n<ol><li><b>Security alert tracker.</b> A daily Cowork task that pulls Windows patches from Microsoft's MSRC API, Apple security releases, and Adobe Acrobat and Reader bulletins, then emails a one-page PDF summary from the tracker's own inbox.</li><li><b>Rate tracker.</b> Reused the alert tracker's script and adapted it to Treasury par yields and SOFR, each tied in a reference table to a firm decision, a target, an owner, and a deadline.</li><li><b>Escalation agent.</b> Reads the tracker's handoff file, re-checks the rule against freshly fetched values, drafts a memo, and waits for approval.</li><li>Split the work so the model fetches and emails while Python makes every decision that must repeat: comparisons, rule checks, duplicates, re-triggers, and PDFs.</li><li>Built a test mode that runs on simulated fixtures with a [TEST] subject line, and blocked the school email domain so tests never reach real inboxes.</li></ol>\n<h3>Controls built in</h3>\n<ul><li>Trigger: a rate escalates only when it moves at least 5 basis points from its last five readings and is at or above its target.</li><li>Approval gate: draft memos need an APPROVE reply from the named approver; one reminder after 24 hours.</li><li>Re-trigger rule: an item that already has a notice gets a new one only if it fell below target and came back, or moved 10 more basis points.</li><li>Every notice and decision is written to an escalation log.</li></ul>\n<h3>What I caught in testing</h3>\n<ul><li>The MSRC API silently ignores filter combinations it does not support and returns unfiltered data, so every returned record must match the product exactly or the query counts as Failed.</li><li>The SOFR \"latest\" endpoint returned stale data, so the tracker searches a date range and uses the newest effective date instead.</li></ul>"
  },
  "business-runs-on-ai": {
    "lede": "A student-led initiative that taught College of Business students practical AI skills.",
    "html": "<h3>My role</h3>\n<p>I helped organize the orientation and developed materials for the follow-up workshops.</p>\n<h3>What I built</h3>\n<ul><li>Prompt refinement activities where students improve a prompt by adding context, a clear task, sources, and output expectations.</li><li>A coffee-shop business case where students work through assumptions and calculations and catch a flawed AI recommendation.</li><li>SIFT source checking built into the materials so students investigate a claim instead of accepting a confident answer.</li><li>Activities that connect AI to students' majors and careers.</li><li>Student worksheets and facilitator guidance.</li></ul>\n<h3>Results</h3>\n<p>The first orientation drew 74 registrations plus walk-ons, in a room for about 120. I also recruited Madison Consulting Club volunteers to help facilitate.</p>"
  },
  "teaching-ai-judgment": {
    "lede": "Research on AI in the accounting major, a one-hour lesson on prompting for checkable work and verifying it, and an MCC session on navigating AI in recruiting.",
    "html": "<h3>Research</h3>\n<p>With a School of Accounting faculty member, I research how AI instruction fits accounting work, where an answer needs sound assumptions, calculations, and judgment.</p>\n<h3>Prompting and Verification lesson</h3>\n<p>A one-hour lesson I taught at the School of Accounting on November 30, 2026: ask AI for work you can check, then check it before your name goes on it.</p>\n<h3>Hands-on practice</h3>\n<ol><li>Run the same vague business question in ChatGPT and Claude and note each one's assumptions.</li><li>Add context and compare what changed.</li><li>Use a six-part prompt to get costs, break-even, and the formulas behind them.</li><li>Change one assumption at a time and predict which matters most.</li><li>Verify one assumption with an outside source and recompute by hand.</li></ol>\n<h3>What students learn</h3>\n<ul><li>How AI works: prediction, tokens, context windows, and when to turn on web search.</li><li>Treating AI like an intern: brief it, check in, review everything.</li><li>Loop engineering: how a loop differs from an agent, and why it needs a stop condition.</li><li>Verifying from three directions: the source, an independent reference, and an expert.</li><li>Protecting data: approved tools only, training off, delete instead of cover.</li></ul>\n<h3>Navigating AI in recruiting (MCC)</h3>\n<p>As Vice President of Education, I ran Madison Consulting Club's September 22, 2026 professional development session:</p>\n<ul><li>What résumé parsers miss, such as text in images, columns, and headers.</li><li>What AI cannot verify from a résumé alone, and why specific evidence beats vague claims.</li><li>Using AI to tailor a draft without inventing skills, results, or numbers.</li></ul>\n<h3>Results</h3>\n<p>27 students rated the November 30 lesson 8.0 of 10, and their confidence in checking AI answers 4.1 of 5. They asked for less time on basics, more advanced material, and slower live demos.</p>"
  }
};
