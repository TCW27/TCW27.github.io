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
