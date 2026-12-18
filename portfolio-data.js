// The only file that holds project content. script.js builds the board and the details cards from it.
// Add a project by copying one entry and adding it to the array.
// Fields:
//   id, week, title, use ("Client Work", "CIS 498 AI for Business", "School", or "Personal Use"),
//   context (shown after use), status ("Built", "Completed", or "Ongoing"), color (dark: "deep-steel", "steel", "slate"; light: "sky", "mist", "fog"),
//   summary (40 words max), image (file in images/), imageAlt, link (file in artifacts/ that opens in the browser),
//   preview (optional list of page images shown in the in-site viewer; used for PDF artifacts so they display on phones too),
//   howMadeLink (one-page PDF in how-made/), tools, risk (topic, exposure, safeguard and evidence),
//   highlights (short points for the board), covers (list of { name, desc } shown in the details card), icon (one of the names in ICONS in script.js).
// image, link, and howMadeLink are optional. Leave them as "" to hide them.

const PORTFOLIO = [
  {
    id: "cpa-redactor",
    icon: "redact",
    week: "Fall 2026",
    title: "CPA Document Redactor",
    use: "Client Work",
    context: "AI Advisor role",
    status: "Built",
    color: "deep-steel",
    summary: "I set the redaction and review rules for a Windows app that removes sensitive information from client documents before AI review.",
    image: "",
    imageAlt: "",
    link: "artifacts/cpa-redactor-demo.pdf",
    preview: ["artifacts/previews/cpa-redactor/page-1.jpg", "artifacts/previews/cpa-redactor/page-2.jpg"],
    howMadeLink: "how-made/cpa-redactor.pdf",
    tools: "Claude",
    risk: {
      "topic": "Client confidentiality",
      "exposure": "An opaque box can leave the underlying text readable. Other details can still identify a client.",
      "safeguard": "The app rebuilds pages locally, scans the output again and flags uncertain handwriting for review.",
      "evidence": "Across seven synthetic documents, it removed all 61 sensitive values and kept all 32 intended values. This test cannot establish accuracy on real client files."
    },
    highlights: ["Local processing for client files", "Signatures removed automatically", "Human review of flagged files", "61 of 61 sensitive test values removed"],
    covers: [
      { name: "AI-assisted app development", desc: "Claude wrote much of the Windows app code; I decided its look, features, and accessibility." },
      { name: "Privacy by design", desc: "Each page is rebuilt from pixels to remove the underlying text." },
      { name: "Human review", desc: "An approve/reject screen appears only for flagged files." },
      { name: "Handwriting rules", desc: "Signatures are always redacted; other handwriting is flagged." },
      { name: "Re-identification risk", desc: "Warns when leftover details could still point to a client." },
      { name: "Measured accuracy", desc: "Tested against a labeled set of fake data and tracked over time." }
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
    summary: "I defined the sources, alert thresholds and approval rules for two scheduled tasks that track security patches and interest rates for a CPA firm.",
    image: "",
    imageAlt: "",
    link: "artifacts/monitoring-agents/index.html",
    howMadeLink: "how-made/monitoring-agents.pdf",
    tools: "Claude, Cowork scheduled tasks, Python, AgentMail",
    risk: {
      "topic": "Monitoring and approval",
      "exposure": "Stale rates or unrelated patch records can trigger the wrong decision.",
      "safeguard": "The tracker checks product names and effective dates. I must approve a draft memo before it becomes final.",
      "evidence": "Testing exposed ignored product filters and stale rates. A product mismatch now fails the query, and the tracker selects the newest effective date."
    },
    highlights: ["Daily security patch alerts", "Rate alerts tied to firm targets", "Checks for stale or mismatched data", "Human approval for draft memos"],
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
    id: "contract-generator",
    icon: "contract",
    week: "Summer 2026",
    title: "Contract Generator",
    use: "Client Work",
    context: "Internship",
    status: "Built",
    color: "fog",
    summary: "I mapped workbook inputs to Word and PowerPoint templates and defined the required fields for a five-document client package.",
    image: "",
    imageAlt: "",
    link: "artifacts/contract-generator-overview.pdf",
    preview: ["artifacts/previews/contract-generator/page-1.jpg"],
    howMadeLink: "how-made/contract-generator.pdf",
    tools: "Claude, Excel VBA, Python",
    risk: {
      "topic": "Document accuracy",
      "exposure": "One missing input can carry through to every document in a package.",
      "safeguard": "The macro validates inputs before generation and warns about unfilled placeholders before saving.",
      "evidence": "A test flagged an outdated start date. I also fixed a renewal step that dropped numeric tax form codes such as 1040."
    },
    highlights: ["Five documents from one workbook", "Required fields checked up front", "Warnings for unfilled placeholders", "Run log for generated documents"],
    covers: [
      { name: "AI-assisted development", desc: "Built the macros with Claude; tested each change in a Python simulation first." },
      { name: "Token templates", desc: "Word and PowerPoint templates filled from one workbook." },
      { name: "Unfilled-token guard", desc: "Warns before saving if any placeholder is still empty." },
      { name: "Bug fixes", desc: "Fixed dropped tax-form codes like 1040 and unfilled deck placeholders." },
      { name: "Data handling", desc: "Label-based dates, name cleanup, and references that survive new rows." },
      { name: "Documentation", desc: "Includes a full setup guide." }
    ]
  },
  {
    id: "meet-the-dukes",
    icon: "people",
    week: "Fall 2026",
    title: "Meet the Dukes: Virtual Org Fair",
    use: "School",
    context: "Team project \u00b7 Product Owner",
    status: "Ongoing",
    color: "steel",
    summary: "As Product Owner, I led an eight-person team, ran sprint reviews and designed a standard profile for JMU’s virtual organization fair.",
    image: "",
    imageAlt: "",
    link: "artifacts/meet-the-dukes.pdf",
    preview: ["artifacts/previews/meet-the-dukes/page-1.jpg"],
    howMadeLink: "how-made/meet-the-dukes.pdf",
    tools: "HTML, CSS, JavaScript, Claude, GitHub",
    risk: {
      "topic": "Access and data quality",
      "exposure": "Unauthorized edits or outdated listings can send students to the wrong contact.",
      "safeguard": "The prototype limits edits by club passcode and flags outdated listings. Browser-only storage limits what these checks can enforce.",
      "evidence": "The team checked 16 profiles against organization sources. The directory contains 494 listings, so the verified subset matters."
    },
    highlights: ["Led an eight-person team", "Listed 494 JMU organizations", "Verified 16 profiles as a team", "Delivered 11 of 14 stories by Sprint 2"],
    covers: [
      { name: "Product ownership", desc: "Ran the backlog and sprint reviews; 11 of 14 stories Done by Sprint 2." },
      { name: "Real data at scale", desc: "Grew from 4 sample profiles to 494 JMU organizations in 12 categories." },
      { name: "Forgiving search", desc: "Ranked results that forgive typos: \"consluting\" still finds Madison Consulting Club." },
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
    summary: "I taught accounting students how to verify AI output and led a Madison Consulting Club session on using AI in recruiting.",
    image: "",
    imageAlt: "",
    link: "artifacts/prompting-and-verification-lesson.pdf",
    preview: ["artifacts/previews/teaching-ai-judgment/page-01.jpg", "artifacts/previews/teaching-ai-judgment/page-02.jpg", "artifacts/previews/teaching-ai-judgment/page-03.jpg", "artifacts/previews/teaching-ai-judgment/page-04.jpg", "artifacts/previews/teaching-ai-judgment/page-05.jpg", "artifacts/previews/teaching-ai-judgment/page-06.jpg", "artifacts/previews/teaching-ai-judgment/page-07.jpg", "artifacts/previews/teaching-ai-judgment/page-08.jpg", "artifacts/previews/teaching-ai-judgment/page-09.jpg", "artifacts/previews/teaching-ai-judgment/page-10.jpg", "artifacts/previews/teaching-ai-judgment/page-11.jpg", "artifacts/previews/teaching-ai-judgment/page-12.jpg", "artifacts/previews/teaching-ai-judgment/page-13.jpg", "artifacts/previews/teaching-ai-judgment/page-14.jpg", "artifacts/previews/teaching-ai-judgment/page-15.jpg", "artifacts/previews/teaching-ai-judgment/page-16.jpg", "artifacts/previews/teaching-ai-judgment/page-17.jpg", "artifacts/previews/teaching-ai-judgment/page-18.jpg", "artifacts/previews/teaching-ai-judgment/page-19.jpg", "artifacts/previews/teaching-ai-judgment/page-20.jpg", "artifacts/previews/teaching-ai-judgment/page-21.jpg", "artifacts/previews/teaching-ai-judgment/page-22.jpg", "artifacts/previews/teaching-ai-judgment/page-23.jpg", "artifacts/previews/teaching-ai-judgment/page-24.jpg", "artifacts/previews/teaching-ai-judgment/page-25.jpg", "artifacts/previews/teaching-ai-judgment/page-26.jpg", "artifacts/previews/teaching-ai-judgment/page-27.jpg", "artifacts/previews/teaching-ai-judgment/page-28.jpg", "artifacts/previews/teaching-ai-judgment/page-29.jpg", "artifacts/previews/teaching-ai-judgment/page-30.jpg", "artifacts/previews/teaching-ai-judgment/page-31.jpg"],
    howMadeLink: "how-made/teaching-ai-judgment.pdf",
    tools: "Claude, ChatGPT, PowerPoint, Google Forms",
    risk: {
      "topic": "AI output verification",
      "exposure": "Plausible answers can contain invented citations or incorrect figures.",
      "safeguard": "Students open the original source, recalculate figures and keep client information out of unapproved tools.",
      "evidence": "I checked each slide statistic against its source. The 27 student ratings reflect perceived helpfulness. They do not establish verification accuracy."
    },
    highlights: ["Designed a six-part prompt", "Taught citation and calculation checks", "Covered AI in recruiting", "8/10 average across 27 ratings"],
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
    summary: "I helped organize an AI orientation for business students and wrote a coffee shop case for the follow-up workshops.",
    image: "",
    imageAlt: "",
    link: "artifacts/business-runs-on-ai-worksheets.pdf",
    preview: ["artifacts/previews/business-runs-on-ai/page-1.jpg", "artifacts/previews/business-runs-on-ai/page-2.jpg", "artifacts/previews/business-runs-on-ai/page-3.jpg", "artifacts/previews/business-runs-on-ai/page-4.jpg", "artifacts/previews/business-runs-on-ai/page-5.jpg", "artifacts/previews/business-runs-on-ai/page-6.jpg"],
    howMadeLink: "how-made/business-runs-on-ai.pdf",
    tools: "Claude",
    risk: {
      "topic": "Business decision risk",
      "exposure": "An AI recommendation can overstate profit by treating additional sales as earnings.",
      "safeguard": "Students check a survey claim against the original report and recalculate contribution after discounts and variable costs.",
      "evidence": "I planted two errors in the exercise. The cited report lacked the JMU statistic, and the draft counted $48 of sales as profit."
    },
    highlights: ["74 orientation registrations", "Workshop guides for facilitators", "Source checks against a Pew report", "Sales and profit comparison"],
    covers: [
      { name: "Reach", desc: "74 registrations plus walk-ons at the first orientation." },
      { name: "Prompt refinement", desc: "Students add context, a task, sources, and output expectations." },
      { name: "Catching flawed AI advice", desc: "A coffee-shop case with a flawed AI recommendation to catch." },
      { name: "Source checking", desc: "SIFT built in so students investigate claims." },
      { name: "AI and careers", desc: "Activities tied to students' majors and careers." },
      { name: "Facilitation", desc: "Worksheets, facilitator guidance, and MCC volunteers." }
    ]
  }
];

// Creative projects shown in the footer.
const CREATIVE = [
  { id: "jmu-village", title: "JMU Village 3D model", summary: "A modular, 3D-printable model of JMU's Village for Residence Life, designed around printer limits with magnetic connections, reusable trees, and hall signs, and corrected again and again against reference material." },
  { id: "mcc-brand", title: "MCC brand design", summary: "Shirt graphics, business cards, recruitment flyers, and presentation design for MCC, held to a purple, yellow, and white palette and accurate JMU architecture." }
];

// "How this was made" pop-up content; the same text is in the one-page PDFs in how-made/ (keep the two in sync).
const HOW_MADE = {
  "cpa-redactor": {
    "lede": "A local Windows program that permanently removes client data from PDFs, Word, Excel, and scans so the firm can use AI on client documents.",
    "html": "<h3>Environment I set up</h3><p>A private GitHub repository built with Claude. GitHub Actions builds the Windows installer and runs security tests, feature tests, and a self-test on every change, and only merges a change when every test passes. The app runs entirely on the user&#x27;s computer; nothing is uploaded.</p><h3>What AI did and what I did</h3><p><b>AI:</b> Claude wrote most of the code a Windows desktop app needs: PDF handling, detection, OCR, and the installer scripts.</p><p><b>Me:</b> I decided what counts as client data, that the review screen appears only for files that need a person, that signatures are always removed and other handwriting is flagged, and how the app looks and stays accessible. I also set the rule that redaction rebuilds each page from pixels instead of drawing a box over text.</p><h3>How I verified it</h3><ul><li>Self-test scorecard on 7 made-up client documents (v1.5.0, Dec. 8, 2026): 61 of 61 sensitive values removed and 32 of 32 values that should stay kept, both with a client list and with automatic detection only.</li><li>A leak check re-opens every saved file and re-reads it, including OCR of each page, for anything that was redacted.</li><li>Limit I keep in mind: the self-test uses fake documents, so it shows the app works as built, not its accuracy on real client files.</li></ul>"
  },
  "contract-generator": {
    "lede": "An Excel workbook with VBA macros that turns one set of client inputs into three Word contracts, a renewal agreement, and a client PowerPoint deck.",
    "html": "<h3>Environment I set up</h3><p>A macro-enabled Excel workbook (a source sheet, a Source Map that ties 18 template tokens to inputs, a validation report, and an automation log) plus Word and PowerPoint templates with {{TOKEN}} placeholders. I tested changes in a Python simulation of the macros before editing the VBA.</p><h3>What AI did and what I did</h3><p><b>AI:</b> Claude helped write and debug the VBA, which grew to 217 procedures.</p><p><b>Me:</b> I designed the source sheet and the token map, decided which fields are required, tested every change against the real workbook in the simulation first, and found the bugs to fix: a renewal step that dropped numeric tax-form codes like 1040, and a token mismatch that let deck placeholders go out unfilled. I also wrote the setup guide.</p><h3>How I verified it</h3><ul><li>Validate Sources runs before anything is generated. In a test run it flagged a maintenance start date more than a year in the past (a test date of 2004).</li><li>The run log records every document: a test run generated 3 contracts in 42.1 seconds and logged how many of the 37 known tokens each template used (8, 14, and 7).</li><li>An unfilled-token guard scans each output for leftover {{...}} placeholders and warns before saving.</li></ul>"
  },
  "meet-the-dukes": {
    "lede": "A virtual student org fair website that helps first-year and transfer students find clubs, Greek life, club sports, and intramurals at JMU.",
    "html": "<h3>Environment I set up</h3><p>Plain HTML, CSS, and JavaScript in a GitHub repository, published free on GitHub Pages. The team worked in Scrum sprints from a product backlog of 14 user stories, and I prepared each sprint review in a Claude Doc.</p><h3>What AI did and what I did</h3><p><b>AI:</b> Claude helped write site code and draft my sprint review script.</p><p><b>Me:</b> As Product Owner for an eight-person team, I owned and prioritized the backlog, ran the sprint reviews, reported what was Done and not Done, and built the profile template every organization page follows. I decided to report intro videos, leader contacts, and intramurals as partly done until the content existed.</p><h3>How I verified it</h3><ul><li>At the Sprint 2 review, 11 of 14 user stories met our definition of Done and 3 were partly done.</li><li>The team checks profiles by hand against each organization&#x27;s own pages: 16 profiles are marked Verified by our team.</li><li>Search was tested with typos; misspelling &quot;consluting&quot; still returns Madison Consulting Club as the top result.</li></ul>"
  },
  "scheduled-monitoring-agents": {
    "lede": "Two scheduled agents for a CPA firm: a daily security-patch alert tracker, then a rate tracker that hands escalations to an agent that drafts memos for approval.",
    "html": "<h3>Environment I set up</h3><p>Claude Cowork scheduled tasks, a dedicated agent email inbox, a Google Drive folder for history and hand-off files, config.json for sources and rules, reference.csv tying each rate to a firm decision, target, owner, and deadline, Python helper scripts, and a test mode that runs on simulated fixtures.</p><h3>What AI did and what I did</h3><p><b>AI:</b> Claude in Cowork fetches the official sources and sends the emails. I built the Python scripts with Claude.</p><p><b>Me:</b> I chose the official sources, wrote the trigger rule (a 5 basis point move from the last five readings and at or above a target), the re-trigger rule, and the approval rule, set each target from a real firm decision, and act as the approver: nothing goes final until I reply APPROVE.</p><h3>How I verified it</h3><ul><li>Ran the rate tracker and escalation agent in test mode at least seven times on Dec. 1 with simulated readings before the first live run.</li><li>Testing showed the MSRC API silently ignores filters it does not support. Every returned record must now match the product exactly, or the query counts as Failed.</li><li>The New York Fed&#x27;s latest-rate endpoint returned stale data in testing, so the tracker searches a date range and uses the newest effective date.</li></ul>"
  },
  "business-runs-on-ai": {
    "lede": "A student-led initiative that taught College of Business students practical AI skills. I helped organize the orientation and developed the workshop materials.",
    "html": "<h3>Environment I set up</h3><p>Two student worksheets and facilitator guidance. Students worked in pairs in ChatGPT or Claude on their own devices, and Worksheet 2 uses a real Pew Research Center report as the source to trace.</p><h3>What AI did and what I did</h3><p><b>AI:</b> Claude helped draft worksheet wording.</p><p><b>Me:</b> I chose the activities and the fictional Campus Corner Coffee case, wrote the AI recommendation with deliberate errors for students to find, checked every number and the Pew source, wrote facilitator guidance, and recruited Madison Consulting Club volunteers.</p><h3>How I verified it</h3><ul><li>Worksheet 2&#x27;s AI draft plants errors on purpose: it credits Pew Research Center with a statistic about JMU students that the real report does not contain, and it counts $48 of extra sales as profit without subtracting variable costs or the 15% discount.</li><li>Students trace the claim to the original report and recompute contribution with a calculator before recommending a pilot.</li><li>The first orientation drew 74 registrations plus walk-ons.</li></ul>"
  },
  "teaching-ai-judgment": {
    "lede": "Research on AI in the accounting major, a one-hour Prompting and Verification lesson at the School of Accounting, and an MCC session on navigating AI in recruiting.",
    "html": "<h3>Environment I set up</h3><p>A 31-slide deck with minute-by-minute speaker notes, a student worksheet, live ChatGPT and Claude demos, a before-and-after self-rating, and a Google Form for feedback.</p><h3>What AI did and what I did</h3><p><b>AI:</b> Claude helped draft slide text and speaker notes.</p><p><b>Me:</b> I chose the case and the six-part prompt, decided what to cut and what to demo live, taught the lesson on Nov. 30, 2026, and ran MCC&#x27;s Sept. 22 session on what résumé scanners miss and how to use AI without inventing facts. As MCC&#x27;s Vice President of Education, I owned that session.</p><h3>How I verified it</h3><ul><li>Checked each statistic on the slides against its source, such as PwC&#x27;s 2026 Global AI Jobs Barometer (AI-skill job postings up 69% versus 9% for all jobs).</li><li>Collected feedback from 27 students: 8.0 of 10 average helpfulness and 4.1 of 5 confidence checking AI answers.</li><li>Students asked for less time on basics, more advanced material, and slower live demos; I am using that in the next version.</li></ul>"
  }
};
