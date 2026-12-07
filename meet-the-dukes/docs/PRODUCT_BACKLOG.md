# Product Backlog: Meet the Dukes

**Product Owner:** Tallon. The backlog is ordered by priority (top = most valuable). The Product Owner reorders it, and the Developers estimate it.

**Status key:** Prototype = working in the starter prototype using sample data. To do = not started.

## Definition of Done

- The feature works in the current Chrome, Firefox and Safari, and on a phone-width screen.
- It meets every acceptance criterion listed for its story.
- It uses real (not placeholder) data where the story depends on content.
- At least one other team member has reviewed the code, and it is merged to `main`.
- The Product Owner has accepted it at the Sprint Review.

## Stories

| Priority | # | User story | Acceptance criteria | Owner(s) | Status |
|---|---|---|---|---|---|
| 1 | 1 | As a first-year student, I can browse campus clubs, organizations, Greek life and intramural teams, so that I can discover ways to get involved. | Home page lists every group with its logo, category, short mission and time commitment, and a sidebar of categories (12 categories) with counts. Results load 30 at a time with a Show more button.. | Taz | Prototype (486 real orgs) |
| 2 | 5 | As a student, I can view an organization's profile, so that I understand its membership requirements and time commitment. | Profile shows mission, day-to-day activities, requirements and time commitment. | Tui, Taz | Prototype |
| 3 | 7 | As a student, I can view leadership contact information, so that I can ask questions before joining. | Profile shows the contact's name, role and an email link. | Carlix (CoB, Greek), Ben (club sports, general orgs) | Real orgs added; leader contacts still needed |
| 4 | 6 | As a student, I can view recruitment schedules and deadlines, so that I join on time. | Profile shows dated recruitment steps in order. Past dates are greyed out. Cards show the next deadline. | Donato | Prototype (needs recruitment dates) |
| 5 | 3 | As a student, I can search by name or keyword, so that I find groups quickly. | Typing filters results live across name, category, mission and interests. | Vivek | Prototype |
| 6 | 2 | As a transfer student, I can filter groups by interest, so that I find communities that match my goals. | Interest chips and a category menu combine with search. "Clear filters" resets everything. | Vivek | Prototype |
| 7 | 8 | As a student, I can browse upcoming open events, so that I can meet members before committing. | Events page lists only Recruitment and Meet the Org events by date, each linking to its host organization. | Donato | Real events added |
| 8 | 4 | As a student, I can watch intro videos from student leaders, so that I learn each group's mission. | Profile embeds a YouTube/Vimeo video, or shows a "coming soon" placeholder. | Tui, Tallon | Prototype (needs videos) |
| 9 | 9 | As a student interested in intramurals, I can view available teams and registration info. | Intramurals page lists season, format, free-agent option and registration deadline. | Ben | Prototype |
| 10 | 10 | As a student, I can save groups and events to favorites, so that I can revisit them. | Save toggles on cards, profiles and events. Favorites page lists saved items. Saved items persist after reload. | Vivek | Prototype (per browser) |
| 11 | 12 | As a leader, I can create and update my group's profile and intro video. | Leader form creates and edits all profile fields and validates the video link. | Taz | Prototype (no login yet) |
| 12 | 13 | As a leader, I can post and update recruitment dates, contact info and open events. | Leader form adds and removes recruitment dates and posts and removes events. | Taz | Prototype (no login yet) |
| 13 | 11 | As a student, I can get reminders about saved events and deadlines, so that I don't miss them. | In-app banner for saved items due within 3 days. Favorites shows the next 7 days. Optional browser notification the day before. | Vivek | Prototype (in-app only) |
| 14 | 14 | As an admin, I can review listings and flag outdated info, so that students can trust the app. | Admin table shows last-reviewed date and a "Needs review" marker after 120 days. Flagging shows a warning on the listing. A leader's edit clears the flag. | Taz | Prototype |

## Technical backlog (enablers)

| # | Item | Why |
|---|---|---|
| T1 | Add leadership contacts (Carlix, Ben) and recruitment dates (Donato) to the 486 real orgs | Required by Definition of Done |
| T2 | Shared backend/database (for example Firebase or Supabase) | Leader edits and admin flags are currently saved only in one browser |
| T3 | Sign-in with roles (student / leader / admin) | Only real leaders should edit their own org, and only admins should flag |
| T4 | Email or push reminders | Story 11 currently works only while the site is open |
| T5 | Hosting (for example GitHub Pages) | So the team and the instructor can demo from a link |
