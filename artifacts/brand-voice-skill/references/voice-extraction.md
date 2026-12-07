# Voice Extraction Diagnostic

Run every dimension below against the firm's samples. The output is a rules block, not a description. The difference matters: "professional and direct" cannot be checked against a draft, while "no contractions, opens on the number, median sentence 14 words" can.

Where the samples disagree with each other, say so and ask the user which sample is most representative. Two samples that conflict usually means two authors.

## Contents

1. Opening move
2. Contractions
3. Sentence length and rhythm
4. Person and address
5. Hedging
6. Specificity density
7. Technical vocabulary
8. Recommendation pattern
9. Contrast and pre-emption
10. Closing move
11. Paragraph shape
12. What is absent

---

## 1. Opening move

Read only the first sentence of each sample. Classify:

- **Finding-first** — the number, the problem, or the conclusion. "Three of your five revenue streams are being recorded under the wrong rule."
- **Context-first** — situation before conclusion. "As part of our year-end review, we examined your revenue recognition."
- **Relationship-first** — greeting, thanks, pleasantry.

Record which, and record what specifically occupies the first eight words. Finding-first firms almost always put a number, a proper noun, or a defect in those eight words.

## 2. Contractions

Count them. Record as a policy, not a tendency: none, occasional, or standard. Check the negatives specifically — "did not" versus "didn't," "is not" versus "isn't" — because these are where mixed usage hides.

This is the single fastest tell that a draft was not written by the firm. Get it exactly right.

## 3. Sentence length and rhythm

Record median length and range. Note whether short sentences are used deliberately for emphasis, and where they land — firms that write decisively often close a paragraph with a short one.

Note sentence openers. Do sentences start with the subject, or with a subordinate clause? "Because the trial balance did not reconcile, the team spent..." reads differently from "The team spent last week cleaning up 140 journal entries that did not reconcile."

## 4. Person and address

Record which the samples use:

- **We / I** — and whether they switch. "I would rather cover the hours" alongside "the team spent" is a firm that speaks as an individual when taking a position and as a firm when reporting work. That distinction is worth preserving.
- **You** — direct address to the client, or third-person reference to the engagement.
- **Passive voice** — count it. Accounting writing drifts passive ("the entries were recorded incorrectly"). If the samples are active, hold the drafts active.

## 5. Hedging

Count hedges per hundred words: may, might, could, generally, typically, potentially, it appears, we believe, in our view, somewhat, relatively.

Firms that write decisively use these rarely, and when they do use them the hedge is load-bearing — it marks genuine uncertainty rather than softening a hard fact. Record the rate and record what the firm hedges *about*. A firm may state facts flatly and hedge only on outcomes it cannot control ("if the IRS reviews the return").

## 6. Specificity density

Count concrete particulars per hundred words: dollar amounts, counts, percentages, names, dates, durations.

High-specificity samples ("$48,200," "four engineers," "140 journal entries," "22 hours," "60 percent") set an expectation that every claim carries its number. In a firm like this, an unquantified claim reads as a gap rather than as a summary — so flag empty quantifiers in drafts aggressively.

Also record the inverse: what the samples *decline* to quantify, and whether they round. "About 60 percent done" is a deliberate approximation of an estimate; "$48,200" is a known figure stated exactly. Match that discipline — estimates get rounded, known figures do not.

## 7. Technical vocabulary

Record three things:

- Terms used without explanation (the reader is assumed to know them)
- Terms used with a brief plain-language consequence attached
- Terms avoided entirely

Most firms that describe themselves as "technical but approachable" are doing the second thing: they keep the term and explain the implication, not the definition. "The dollar amounts are right, the timing is wrong, so this is a correction and not a restatement" assumes the reader knows what a restatement is and tells them why it matters that this is not one.

Do not confuse this with simplification. Removing the technical term is a different voice from keeping it and explaining the stakes.

## 8. Recommendation pattern

Most professional correspondence exists to recommend something. Record the shape:

- Is a recommendation stated at all, or only options presented?
- Is it stated as preference ("I would rather"), instruction ("you should"), or plan ("here is the fix")?
- Is a reason attached? A tradeoff? An alternative that was rejected?
- Where does it sit — opening, closing, or both?

Note whether the firm names the cost of the alternative. "The hours cost less than the relationship would" and "we would rather build it before January than try to reconstruct it later" are the same move: the recommendation is justified by comparison, not by assertion. Firms that do this consistently need it in every draft, because without it their recommendations read as unexplained.

## 9. Contrast and pre-emption

Look for constructions that name what something is *not*:

- "This is not extra work they asked for."
- "This is a correction and not a restatement."
- "The credit is solid, but we are missing one thing."

This is a deliberate move — the writer anticipates the reader's wrong conclusion and closes it off before the reader reaches it. Firms that do this are writing for readers who will push back. If it appears in the samples, build it into drafts: identify what the reader will wrongly assume and negate it explicitly.

## 10. Closing move

Read only the last sentence of each sample. Classify: recommendation, next step with owner and date, consequence, offer to discuss, pleasantry, or nothing (the document just stops).

Many decisive firms have no closing move at all. The last sentence is the last piece of content. Adding a courteous sign-off to a firm that does not use one is a visible mismatch.

## 11. Paragraph shape

Record typical paragraph length in sentences, and whether paragraphs are single-topic. Note whether the samples use headers, bullets, or unbroken prose — short decisive memos often use none, and adding structure to a firm that writes in tight prose blocks changes the voice more than any word choice will.

## 12. What is absent

List what the samples never do. This catches the defaults that would otherwise creep in:

- No greeting or sign-off
- No apology or cushioning before bad news
- No "please let me know if you have any questions"
- No restatement of what the reader already told you
- No summary paragraph restating the body

Absence is harder to notice than presence and is where generic business-writing habits reassert themselves. Write the absence list explicitly into the rules block so it can be checked.

---

## Output format

Write the rules block into the brand profile like this:

```markdown
## Voice rules (extracted from samples, [date])

- Opening: finding-first; number or defect within first 8 words
- Contractions: none, including negatives
- Sentences: median ~14 words, range 6-32; short sentence closes the paragraph
- Person: "we" for firm work, "I" for taking a position; active voice
- Hedging: rare (~1 per 100 words); hedges only on outcomes outside firm control
- Specificity: high (~6 particulars per 100 words); known figures exact, estimates rounded
- Technical terms: kept, with consequence explained rather than definition
- Recommendation: stated as preference, reason attached, cost of alternative named
- Pre-emption: names what the situation is not, before the reader assumes it
- Closing: no sign-off; last sentence is content
- Never: greetings, cushioning, "let me know if you have questions," summary paragraphs
```

Every line is checkable against a draft. That is the test of whether the extraction succeeded.
