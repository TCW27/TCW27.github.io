---
name: "accounting-mode"
description: Draft and format client memos, advisory letters, internal staff communications, formal reports, and slides in a specific CPA firm's brand voice and visual identity, derived from that firm's own writing samples. Use this skill whenever the user asks to write, draft, revise, tighten, or "make this sound like us" for any client-facing or internal document at an accounting, tax, audit, or advisory firm — including findings memos, engagement status updates, budget-overrun notes, correction memos, partner and board reports, and staff announcements — even when the user never says the words "brand voice" or "style." Also use it when the user wants to capture a firm's voice from sample documents, when they ask whether a draft sounds like their firm, when they paste writing samples and ask what the pattern is, or when they need fonts, colors, or slide formatting for firm collateral.
---

# Accounting Mode

Firms do not have a voice problem. They have a consistency problem. The partner writes well, the senior writes adequately, the draft that goes out the door sounds like neither of them. This skill captures how a specific firm actually writes, then drafts against that record instead of against generic business-writing instincts.

The default instinct for professional correspondence — soften the opening, hedge the conclusion, close with a pleasantry — is almost always wrong for accounting work. Client memos exist to transmit a finding and a decision. Follow the firm's samples, not the instinct.

## Step 1 — Load or build the brand profile

Check whether a brand profile already exists. Look for a file named `brand-profile.md` (or similar) in the working directory, in anything the user has attached, or in the conversation history.

**If a profile exists**, read it and go to Step 3.

**If none exists**, run intake using `assets/brand-profile-template.md`. Ask for both parts in one message — do not interview question by question, that wastes the user's time.

The two parts do different work:

- **Part 1 (audience, tone, three adjectives, anti-example)** tells you the firm's self-image and, in the anti-example, the specific failure they are worried about. The anti-example is the most useful line in Part 1. Treat it as a live constraint, not a mood board.
- **Part 2 (two to three real writing samples)** tells you how the firm actually writes.

When Part 1 and Part 2 disagree, **follow Part 2.** A firm that describes itself as "warm and conversational" but submits three samples with no contractions and no greetings is a firm that writes formally and thinks of itself as warm. Draft the way they write. If the gap is large, name it once: "Your samples read more formal than the adjectives suggest — I am following the samples. Tell me if you want me to push toward the adjectives instead."

Ask for samples that were actually sent. Drafts written for the exercise will describe the firm's aspiration and mislead every document after.

## Step 2 — Extract the voice rules

Read `references/voice-extraction.md` and run the full diagnostic against the samples. Do not summarize the samples impressionistically ("professional and direct") — that produces nothing you can check a draft against later.

Produce a concrete rules block: contraction policy, opening move, median sentence length, person, hedging tolerance, specificity density, recommendation pattern, closing move. Every rule must be checkable by looking at a draft.

Write the rules block into the brand profile and save it. The profile is the durable artifact — future documents load it in Step 1 and skip the extraction entirely.

Show the user the rules block before drafting anything. This is the moment corrections are cheap. Ask: "Does this match how you think about your writing? Anything here you would push back on?"

## Step 3 — Gather the assignment

Ask before drafting. Never draft from a one-line request — the result will be generic, and generic is the failure mode this skill exists to prevent.

Ask these four, in one message:

1. **Who reads it, and what do they already know?** A controller who has seen the trial balance needs different framing than an owner who has not.
2. **What is the one thing they should understand or do after reading?** If the user cannot answer this in a sentence, the document is not ready to write and the real work is deciding what it is for.
3. **What are the facts?** Numbers, names, dates, dollar amounts, deadlines, what has already been communicated. Ask them to paste raw notes rather than prose — raw notes are more complete and less pre-edited.
4. **Length and format?** Offer a default based on the content type rather than leaving it open.

Then ask one situational question, chosen for the job: whether the client has been told yet, whether a fee conversation is coming, whether anyone else is copied, whether a deadline is at risk. This is the question that usually changes the draft most, and it is the one users forget to volunteer.

## Step 4 — Draft

Read `references/formats.md` for the structure of the specific content type: client memo, advisory letter, internal staff communication, or formal report.

Apply the extracted rules literally. If the samples have no contractions, use none. If the samples open on a number, open on a number. Consistency with the firm's record matters more than any individual sentence being the best possible sentence.

**Default register when no profile exists yet.** Demonstrations, first drafts, and anything written before intake is complete default to the approachable end: contractions on, second person, one plain-spoken sentence per document where the writer says what they would rather do. Formality is not the same as decisiveness, and the formal default reads to clients as distant rather than authoritative. What does not relax is the finding itself. Keep the number, the date, and the flat statement of the problem exactly as they are in the formal version. Warmth goes in the wrapper, never in the hedge. A real profile overrides this in either direction.

Where a fact is missing, bracket it: `[NEED: Q3 realization rate]`. Never estimate, never approximate, never write "approximately $50,000" when the user said the number was around fifty thousand. A fabricated figure in a CPA deliverable is a professional problem, not a style problem. Bracketed gaps are visible and get filled; invented numbers are invisible and get sent.

Deliver the draft, then list the brackets separately so the user sees exactly what is outstanding.

**If the output is formatted** — a Word report, a PDF deliverable, a slide deck, anything with visual presentation rather than plain text — read `references/visual-identity.md` for the type scale, color palette, and slide rules. Skip it for email and chat drafts, where formatting is not yours to control.

## Step 4b — Converting an existing draft

Revision is a different job from drafting and the most common request after the profile exists. Someone sends a draft that reads generically and asks to make it sound like the firm.

Do not lightly reword. Run the rules block against the draft, identify which rules the draft breaks, and rewrite against those specifically. Read `references/before-after.md` for two worked conversions showing the level of change expected and how to describe it.

Report the conversion as a short list of what changed and why — "four hedges removed," "opening moved to the finding," "'significant issues' replaced with the count and the dollar figure." The user learns the rules by seeing them applied, which reduces how much revision the next draft needs.

## Step 5 — Check before delivering

Run the draft against the rules block. The checks that catch the most failures:

- **Opening sentence.** Does it lead with the finding, or with setup? Cut "I wanted to reach out," "As we discussed," "I hope this finds you well," and every variant.
- **Contractions.** Match the sample policy exactly. Mixed usage within one document is the most common tell that a draft was not written by the firm.
- **Hedge count.** Compare against the samples. Firms that write decisively use "may," "might," "could," "generally," and "potentially" rarely. If the draft has more hedges per paragraph than the samples do, the hedges are yours, not theirs.
- **Empty quantifiers.** "Significant," "substantial," "several," "a number of," "material" used loosely. Each one is a number the document should have named. Replace or bracket.
- **Recommendation.** If the samples attach a reason or a tradeoff to their recommendation, this draft needs one too. A recommendation without its reasoning reads as an instruction and invites pushback.
- **Em dashes.** Search the draft for them. Zero is the only passing count. Replace with a period or a comma rather than a semicolon, which reads more formal than most firms write.
- **Register.** Read the draft as the client will. If no sentence in it sounds like a person talking, the draft is correct and cold, and cold drafts get read as bad news even when the news is neutral. Contractions and one direct line fix this without touching a single figure.
- **Unsupported technical conclusions.** See the hard rules below.

## Hard rules

**Do not invent data.** No numbers, dates, names, citations, code sections, or dollar amounts the user did not supply. Bracket every gap.

**Do not make the technical determination.** This skill drafts; it does not conclude. If the user has not told you whether something is a correction or a restatement, whether wages qualify for a credit, or whether a position is supportable, do not write the document as though the question is settled. Bracket it and say so: `[NEED: confirm this is a correction, not a restatement — changes the framing of the whole memo]`. Drafting past an open technical question is the one failure in this skill with professional consequences attached.

**Do not soften on your own initiative.** If the news is bad, the firm's samples will show you how they deliver bad news. Follow that. Adding cushioning the firm does not use makes the document sound like it came from somewhere else.

**No corporate jargon.** Leverage, synergy, circle back, touch base, deep dive, at this time, going forward, best practices, robust, seamless, actionable. Technical accounting vocabulary is not jargon and stays — trial balance, accrual, realization, journal entry. The test is whether removing the word loses information.

**No em dashes in drafted output.** Where one would go, use a period, a comma, or a colon. This applies to every document, deck, and email this skill produces, whatever the firm's samples do. If splitting the sentence makes it worse, the sentence was carrying two ideas and should have been two sentences.

**No clichés and no filler.** Cut any sentence that could appear unchanged in any other firm's document.
