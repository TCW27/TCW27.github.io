# Visual Identity

Typography and color for formatted documents, reports, and slides. Load this when producing anything with visual formatting — a Word report, a PDF deliverable, a slide deck, a letterhead memo. Skip it for plain email and chat drafts.

Color values below were sampled directly from the firm's live site. They are the brand, not a proposal. Do not substitute.

## Contents

1. Color palette
2. Applying color
3. Typography
4. The uppercase label pattern
5. Slide application
6. Marketing voice is not deliverable voice

---

## 1. Color palette

| Role | Name | Hex | RGB | Contrast on white |
|---|---|---|---|---|
| Primary | Brand blue | `#266092` | 38, 96, 146 | 6.62:1 |
| Structural dark | Charcoal | `#23262D` | 35, 38, 45 | 15.14:1 |
| Rules and dividers | Light steel | `#92AFC8` | 146, 175, 200 | 2.29:1 |
| Background | White | `#FFFFFF` | 255, 255, 255 | — |
| Text | Black | `#000000` | 0, 0, 0 | 21:1 |

Brand blue appears identically in the logo mark, the primary button fill, and the phone number. Charcoal appears identically in the navigation bar, the secondary button, and the footer. The firm is disciplined about these two — match them exactly.

**Light steel fails contrast for text at 2.29:1.** It is a rule and divider color only. Never set type in it.

White on brand blue reaches 6.62:1 and white on charcoal reaches 15.14:1, so both work as filled bands with reversed type. Brand blue on charcoal is 2.29:1 — never stack them.

**One extension, clearly marked.** The site has no color for flagging a variance or an adverse finding, because marketing collateral never needs one. Findings memos do. Use muted brick `#A64C31` (5.68:1 on white) for overruns, missed deadlines, and negative figures. This is an addition to the brand, not part of it — say so if anyone asks, and drop it if the firm objects.

## 2. Applying color

- **Charcoal** — body text in long documents, header and footer bands, table header fills. The firm's own structural dark, and easier on the eye than pure black across many pages.
- **Black** — matches the site exactly for headlines and short-form body. Use it where fidelity to the site matters more than reading comfort.
- **Brand blue** — section headings, the letterhead rule, primary chart series, links, callout boxes, button fills.
- **Light steel** — the short centered rule under a headline (a signature of the site), table gridlines, chart gridlines, sidebar borders.
- **Brick** — flagged findings only. A document with three brick items has flagged nothing.

Never use color as the only carrier of meaning. A flagged variance gets brick **and** a label, because someone will print it in grayscale.

## 3. Typography

The site pairs a high-contrast display serif against a humanist sans. Keep that structure.

**Headings — Playfair Display.** The wordmark, hero line, and section headlines all run a didone-style serif with strong thick-to-thin contrast, vertical stress, and ball terminals. Playfair Display is the closest free match and very likely the actual face. Confirm against the site's stylesheet before committing firm-wide.

**Body — Mulish.** The body copy is a humanist sans with a tall x-height, double-story *a*, and open round forms. Mulish matches closely. Nunito Sans is an acceptable alternative if Mulish is unavailable.

| Role | Font | Weight | Size (print/doc) |
|---|---|---|---|
| Document title | Playfair Display | Bold 700 | 26-30 pt |
| Section heading | Playfair Display | Bold 700 | 16-18 pt |
| Subheading | Mulish | Bold 700 | 12-13 pt |
| Body text | Mulish | Regular 400 | 11 pt / 1.5 line height |
| Table and figure data | Mulish | Regular 400 | 10 pt, **tabular lining figures** |
| Captions, footnotes, source lines | Mulish | Regular 400 | 9 pt |
| Buttons, nav, labels | Mulish | Semibold 600 | Uppercase, letterspaced |

**Playfair Display is display-only.** Its stroke contrast collapses below roughly 14 pt — the hairlines thin out in print and on low-resolution screens. Never set body text, table data, or footnotes in it. This is the most common way a brand like this gets misapplied.

**Tabular figures are not optional in accounting work.** Proportional numerals make dollar columns ragged and misread. In Word, set the number style to tabular lining; in CSS, `font-variant-numeric: tabular-nums lining-nums`. Right-align every currency column and align on the decimal.

**Office fallback.** If the fonts cannot be installed firm-wide, use Georgia for headings and Aptos for body. Georgia is a low-contrast serif and will lose the display character entirely — the documents will read as competent rather than as the firm. Treat the fallback as a constraint to escape, not a settled choice.

## 4. The uppercase label pattern

Uppercase with generous letterspacing is a brand signature, not incidental styling. It appears in the navigation, the button labels, the "CERTIFIED PUBLIC ACCOUNTANTS" line under the wordmark, and the footer links.

Carry it into documents for table headers, section labels, figure labels, and cover-page metadata lines. Roughly 0.08em of tracking at small sizes.

Do not use it for headings. Headings are Playfair Display in sentence or title case. Uppercase is for labels, which are structural rather than content.

## 5. Slide application

| Role | Font | Size (16:9) |
|---|---|---|
| Assertion title | Playfair Display Bold | 28-32 pt |
| Supporting line | Mulish Regular | 18-20 pt |
| Chart and table labels | Mulish Regular | 14 pt |
| Source and footnote | Mulish Regular | 11 pt |

Slide backgrounds are white. Use a charcoal band for section dividers with reversed type, and the light steel rule under the title where the site uses it.

The title states the finding as a full sentence — "Three revenue streams are recorded under the wrong rule," not "Revenue Recognition." One idea per slide, and the visual is the proof of the title rather than a decoration beside it. If the title and the visual are not making the same claim, that is two slides.

## 6. Marketing voice is not deliverable voice

The site's copy is warm and relational: a family of professionals with compassion for one another, partnering with clients on tax strategies as well as life strategies. The writing samples in the brand profile are the opposite register — quantified, direct, no cushioning.

Both are real, and they serve different readers. Website copy is recruiting and prospecting. A findings memo tells an existing client the balance sheet is overstated by $61,000.

**Take the visual identity from the site. Take the voice from the samples.** Do not let the warmth of the marketing copy soften a deliverable. If the user asks for website or recruiting content specifically, that is the one case where the site's register applies — and ask before switching, because it departs from everything else this skill produces.
