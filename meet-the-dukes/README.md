# Meet the Dukes

An app that helps JMU students, especially first-year and transfer students, discover and connect with campus clubs, organizations and intramural sports teams. It works like a virtual student org fair: leaders post intro videos, missions, recruitment schedules, contact info and open events.

## Run it

No install or build step is needed.

- Open `index.html` in a browser, **or**
- Serve the folder locally: `python -m http.server 8000`, then go to http://localhost:8000

Data is saved in the browser (localStorage) for now. **Admin → Reset demo data** restores the seed data.

## Project layout

| Path | What it is |
|---|---|
| `index.html` | Page shell and navigation |
| `css/styles.css` | Styling (JMU purple and gold, Arvo headings) |
| `img/` | Banner photo, org logos, Student Org Night photos |
| `js/data.js` | Categories, events, team list, photo gallery, and the first 20 organizations |
| `js/orgs-more.js` | 40 more College of Business and professional clubs |
| `js/orgs-directory.js` | The other 426 student organizations, club sports and Greek chapters |
| `js/team-profiles.js` | Profiles the team researched (Club_Info). These override the directory text and show a "Verified by our team" badge. Add new verified profiles here. |
| `js/contacts.js` | Leadership details from public JMU pages: College of Business club emails and advisors, Greek chapter presidents and facts, and club contact officers. Team-confirmed contacts take priority. |
| `js/app.js` | All views, routing, favorites, reminders, leader and admin tools |
| `js/search.js` | The search engine: relevance ranking, typo tolerance, nicknames, suggestions |
| `js/access.js` | Passcode fingerprints for each organization and the site admin (never the passcodes themselves) |
| `js/sha256.js` | Small SHA-256 helper used to check passcodes |
| `docs/PRODUCT_BACKLOG.md` | User stories, acceptance criteria, owners and status |

## Features (mapped to user stories)

| # | Story | Where |
|---|---|---|
| 1 | Browse organizations | Browse page |
| 2 | Filter by interest | Interest chips and category menu on Browse |
| 3 | Search by name or keyword | Search box on Browse, with suggestions as you type |
| 4 | Intro videos | Organization profile (YouTube/Vimeo embed) |
| 5 | Profiles with requirements and time commitment | Organization profile |
| 6 | Recruitment schedules and deadlines | Profile timeline, next deadline on each card |
| 7 | Leadership contacts | Profile "Contact leadership" (mailto link) |
| 8 | Upcoming recruitment and meet-the-org events | Events page (filter by type) |
| 9 | Intramural sports info | Intramurals page |
| 10 | Save favorites | ☆ Save buttons, Favorites page |
| 11 | Reminders | Banner for items due within 3 days, Favorites shows 7 days, optional browser notifications |
| 12 | Leaders manage profile and video | Leader sign in, then **Edit this page** on your own profile |
| 13 | Leaders manage recruitment, contacts and events | Same editing view: recruitment dates and an events section |
| 14 | Admins review and flag outdated info | Site admin sign in, then Admin |

## Leader sign in and passcodes

- **Every organization has its own passcode.** A leader picks their organization on **For Leaders**, enters the passcode, and can then edit only that organization's page. A site admin passcode can edit every page and opens the Admin tools.
- **Editing happens on the page itself.** Signed in on your own profile, choose **Edit this page**. Every section turns into a field in place. Students see the changes after **Save changes**.
- **Leader dashboard:** shows how complete the page is, upcoming events, and a form to change the passcode.
- **Admins** can find any organization, flag or review it, issue a new passcode (shown once), and add new organizations.
- **Passcode list:** the full list (`leader-passcodes.csv`) is **not** part of the site or this repository. The product owner holds it and gives each president only their own passcode.

**Security note:** this is a front-end prototype. Passcodes are checked in the browser against SHA-256 fingerprints, and edits are saved only in the browser that made them. That's enough for a class demo, but anyone who reads the code could get around it. Real protection needs a server that checks passcodes (or JMU sign-in) and stores the edits.

## Motion

Animations follow published guidance:

- **[NN/g](https://www.nngroup.com/articles/animation-duration/):** about 100 ms for small feedback, 200–300 ms for bigger changes, never 500 ms or more. Things enter with ease-out and leave a little faster.
- **[web.dev](https://web.dev/articles/animations-guide):** only transform and opacity are animated, which keeps motion smooth.
- **[MDN](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API):** pages cross-fade using the View Transitions API, with a simple fade-up in browsers without it.

What moves:

- Result cards fade up in a short stagger when you open the page or change a filter (not while typing).
- Cards lift on hover, and buttons press in when clicked.
- The Save star pops when you save.
- Suggestions drop in, and dialogs and the editing bar slide in.
- Sections lower on a page fade in as you scroll to them.

Everything turns off when a visitor's device is set to **reduce motion** ([web.dev](https://web.dev/articles/prefers-reduced-motion)).

## Search

Search ranks results by relevance and:

- tolerates typos ("fiannce", "soccor", "consluting")
- understands nicknames and shorthand ("frat", "premed", "a cappella", "akpsi", "sigep", "pike")
- matches each word separately
- highlights what matched
- suggests organizations and categories as you type (use the arrow keys and Enter)
- offers "Did you mean…" when nothing matches

Press **/** anywhere on the Organizations page to jump to the search box. Searches and filters are saved in the address bar, so you can share or bookmark them.

## Where the data comes from

Organizations, events and photos were collected from JMU's public student organization directory in November 2026. The website itself doesn't mention or link to that directory, because Meet the Dukes is meant to replace it.

- **487 organizations:** every student-run organization, club sport and Greek chapter in JMU's directory, plus 2 intramural leagues. University offices and departments are left out.
  - The first 60, with hand-edited descriptions, are in `js/data.js` and `js/orgs-more.js`.
  - The other 426 are in `js/orgs-directory.js`, trimmed automatically from what each group wrote. Fix any that read oddly there.
- **All 7 JMU colleges** as their own filter (`js/colleges.js`), so each college is listed the same way.
- **11 categories:** Greek Life, Club Sports, Intramural Sports, Professional & Pre-Professional, Academic & Honor Societies, Arts, Music & Media, Cultural & Identity, Faith & Spirituality, Health & Wellness, Service & Advocacy, and Special Interest & Social.
- **Logos** in `img/logos/`, named by BeInvolved club ID.
- **Photos** in `img/photos/` from past Student Org Nights and the College of Business org fair, plus a campus photo in `img/banner.jpg`.
- **Events:** only **Recruitment** and **Meet the Org** events are listed. The leader form only offers those two types.

### Still to fill in

| What | Who | Where |
|---|---|---|
| Points of contact for College of Business and Greek Life orgs | Carlix | `contact` on each org in the three org files |
| Points of contact for club sports and all other student orgs | Ben | `contact` on each org in the three org files |
| Recruitment schedules and new recruitment / meet-the-org events | Donato | `recruitment` on each org, and `SEED_EVENTS` |
| Intramural seasons and registration links | Ben | the two intramural entries |

The Admin page shows each org's team owner and what information is still missing.

## Editing data

Edit `js/data.js`. Each organization looks like this:

```js
{
  id: "unique-id",
  owner: "Ben",                           // team member responsible for this listing
  name: "Club Name",
  category: "Club Sports",                // one of CATEGORIES
  council: "Panhellenic Council",         // Greek Life only
  interests: ["Fitness", "Competition"],  // values from INTERESTS
  logo: "img/logos/66025.png",
  photo: "img/photos/....jpg",            // optional, shown until a video is added
  mission: "...",
  dayToDay: "...",
  requirements: "",                       // "" shows "Not listed yet"
  timeCommitment: "",
  videoUrl: "",                           // YouTube or Vimeo link
  contact: { name: "", role: "President", email: "" },
  recruitment: [{ label: "Application deadline", date: "2027-01-20T23:59:00-05:00" }],
}
```

Events go in `SEED_EVENTS`. Each one needs a `type` of `"Recruitment"` or `"Meet the Org"`, and either an `orgId` that matches an organization or a `host` name.

After editing, go to **Admin > Reset demo data** (or clear the site's browser storage) to load the new data.

## Team

| Member | Role |
|---|---|
| Tallon | Product Owner: oversees everything, steps in where needed, leads website design |
| Taz | Lead developer |
| Vivek | Developer |
| Sarah | Functional requirements and user stories |
| Carlix | 2+ College of Business clubs and 2+ Greek organizations: descriptions and points of contact |
| Ben | 2+ club sports and general student orgs: descriptions and points of contact |
| Donato | Recruitment schedules and upcoming recruitment / meet-the-org events |
| Tui | Sample profile page |

The site's **About** page lists the team as well.
