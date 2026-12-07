// Seed data for Meet the Dukes: real JMU organizations and events.
// More business and professional clubs are in orgs-more.js, and every other
// student-run organization in JMU's directory is in orgs-directory.js.
//
// Still to fill in (see `owner` on each org):
//   - Carlix: points of contact for the College of Business and Greek Life orgs
//   - Ben: points of contact for club sports, student orgs and professional orgs
//   - Donato: recruitment schedules (the `recruitment` lists) and new events
// Leave a field as "" if it is not known yet; the site shows "Not listed yet".

const CATEGORIES = [
  "College of Business",
  "Greek Life",
  "Club Sports",
  "Intramural Sports",
  "Professional & Pre-Professional",
  "Academic & Honor Societies",
  "Arts, Music & Media",
  "Cultural & Identity",
  "Faith & Spirituality",
  "Health & Wellness",
  "Service & Advocacy",
  "Special Interest & Social",
];

const INTERESTS = [
  "Business & Careers", "Leadership", "Service", "Fitness", "Competition",
  "Music & Performance", "Writing", "Mentoring", "Brotherhood & Sisterhood",
  "Culture & Identity", "Games & Social", "Academics", "Faith & Spirituality",
  "Health & Wellness", "Outdoors & Environment", "Politics & Advocacy",
];

// Only these two kinds of events are listed on the site.
const EVENT_TYPES = ["Recruitment", "Meet the Org"];

const TEAM = [
  { name: "Tallon Cummings-Watson", role: "Product Owner", work: "Oversees the project, steps in where needed, and leads website design.", email: "cummintg@dukes.jmu.edu" },
  { name: "Taz", role: "Lead Developer", work: "Builds and maintains the site's code and reviews changes." },
  { name: "Vivek", role: "Developer", work: "Builds features such as search, filters, favorites and reminders." },
  { name: "Sarah Fila", role: "Requirements", work: "Writes the functional requirements and user stories.", email: "filase@dukes.jmu.edu" },
  { name: "Carlix", role: "Org Research", work: "Two College of Business clubs and two Greek organizations: descriptions and points of contact." },
  { name: "Ben", role: "Org Research", work: "Two club sports and general student organizations: descriptions and points of contact." },
  { name: "Donato", role: "Recruitment & Events", work: "Recruitment schedules and upcoming recruitment and meet-the-org events." },
  { name: "Tui", role: "Sample Profile", work: "Designed the sample organization profile page." },
];

const contactVia = () => ({ name: "", role: "", email: "" });

const SEED_ORGS = [
  // ---------------- College of Business (Carlix) ----------------
  {
    id: "american-marketing-association", owner: "Carlix",
    name: "American Marketing Association", category: "College of Business",
    interests: ["Business & Careers", "Leadership", "Service"],
    logo: "img/logos/65795.jpg",
    mission: "The American Marketing Association strives to be the most relevant force and voice shaping marketing around the world, an essential community for marketers.",
    dayToDay: "Members build marketing and social skills in a relaxed setting, and put marketing tactics to work on campus and beyond through community service and event planning.",
    requirements: "", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "society-of-entrepreneurs", owner: "Carlix",
    name: "Society of Entrepreneurs", category: "College of Business",
    interests: ["Business & Careers", "Leadership"],
    logo: "img/logos/65773.png",
    mission: "Bring together JMU's student entrepreneurs to develop each other to be the next great business founders.",
    dayToDay: "Community, networking, alumni connections, events and accountability. Members learn from each other, teach each other, and stand out.",
    requirements: "", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "women-in-business", owner: "Carlix",
    name: "Women in Business", category: "College of Business",
    interests: ["Business & Careers", "Leadership"],
    logo: "img/logos/66022.jpg",
    mission: "To provide an open and encouraging environment for businesswomen.",
    dayToDay: "Professional development with help from outside companies, other student organizations, and guest speakers who share information related to the group's values.",
    requirements: "", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "financial-management-association", owner: "Carlix",
    name: "Financial Management Association", category: "College of Business",
    interests: ["Business & Careers", "Academics"],
    logo: "img/logos/65863.jpg",
    mission: "To educate members on financial literacy and smart money management, building better spending habits and planning for long-term financial stability and flexibility.",
    dayToDay: "Networking opportunities, workshops, leadership opportunities and academic support.",
    requirements: "", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },

  // ---------------- Greek Life (Carlix) ----------------
  {
    id: "alpha-phi-alpha", owner: "Carlix",
    name: "Alpha Phi Alpha Fraternity, Inc.", category: "Greek Life", council: "Inter-Cultural Greek Council",
    interests: ["Brotherhood & Sisterhood", "Leadership", "Service", "Culture & Identity"],
    logo: "img/logos/65661.png",
    mission: "Alpha Phi Alpha develops leaders, promotes brotherhood and academic excellence while providing service and advocacy for our communities.",
    dayToDay: "Opportunities for personal growth and leadership development, along with a lifelong network of brothers.",
    requirements: "Membership is through the chapter's intake process.", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "delta-sigma-theta", owner: "Carlix",
    name: "Delta Sigma Theta Sorority, Inc.", category: "Greek Life", council: "Inter-Cultural Greek Council",
    interests: ["Brotherhood & Sisterhood", "Service", "Leadership", "Culture & Identity"],
    logo: "img/logos/65662.png",
    mission: "An organization of college-educated women committed to the constructive development of its members and to public service, with a primary focus on the Black community.",
    dayToDay: "Rooted in sisterhood, scholarship and service. Members take on leadership roles, develop programs and carry out community service.",
    requirements: "Membership is through the chapter's intake process.", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "alpha-delta-pi", owner: "Carlix",
    name: "Alpha Delta Pi", category: "Greek Life", council: "Panhellenic Council",
    interests: ["Brotherhood & Sisterhood", "Service", "Leadership"],
    logo: "img/logos/65692.png",
    mission: "Alpha Delta Pi provides resources for educational, leadership and philanthropic activities that improve the lives of women and the communities they serve.",
    dayToDay: "Lifelong friendships while serving the chapter's philanthropy, Ronald McDonald House Charities, with academic and wellness support for members.",
    requirements: "Membership is through Panhellenic recruitment.", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "sigma-phi-epsilon", owner: "Carlix",
    name: "Sigma Phi Epsilon", category: "Greek Life", council: "Interfraternity Council",
    interests: ["Brotherhood & Sisterhood", "Leadership", "Fitness"],
    logo: "img/logos/65720.png",
    mission: "Founded on the Cardinal Principles of Virtue, Diligence and Brotherly Love, SigEp's vision is \"Building Balanced Leaders for the World's Communities\" through a commitment to Sound Mind and Sound Body.",
    dayToDay: "Members can run for the executive board and gain volunteer experience. Above all, you gain brothers and friends who stay in your life long after graduation.",
    requirements: "Membership is through IFC recruitment.", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },

  // ---------------- Club Sports (Ben) ----------------
  {
    id: "club-pickleball", owner: "Ben",
    name: "Club Pickleball", category: "Club Sports",
    interests: ["Fitness", "Competition", "Games & Social"],
    logo: "img/logos/67916.png", photo: "img/photos/org-night-pickleball.jpg",
    mission: "Bringing together students who share a passion for pickleball, challenging members to improve their skills while playing for the joy of the sport.",
    dayToDay: "A competitive team atmosphere with gatherings outside of practice. The club travels to local, regional and national tournaments and tries to bring everyone along.",
    requirements: "", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "mens-club-volleyball", owner: "Ben",
    name: "Men's Club Volleyball", category: "Club Sports",
    interests: ["Fitness", "Competition"],
    logo: "img/logos/66062.png",
    mission: "Competitive intercollegiate volleyball while forming lifelong relationships, staying involved in the community, and helping JMU when needed.",
    dayToDay: "Practices four times a week and 3–5 tournaments a semester at colleges on the East Coast, ending with a national tournament.",
    requirements: "", timeCommitment: "Practices 4 times a week, plus tournaments", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "womens-rugby-club", owner: "Ben",
    name: "Women's Rugby Club", category: "Club Sports",
    interests: ["Fitness", "Competition"],
    logo: "img/logos/66074.png",
    mission: "To encourage the JMU community to join and play rugby. No experience needed, and the team will teach you everything you need to know.",
    dayToDay: "A competitive, accepting sport with travel to compete at several levels.",
    requirements: "No experience needed.", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "club-roundnet", owner: "Ben",
    name: "Club Roundnet (Spikeball)", category: "Club Sports",
    interests: ["Fitness", "Competition", "Games & Social"],
    logo: "img/logos/66046.jpg", photo: "img/photos/roundnet.jpg",
    mission: "To introduce more people to the sport of roundnet and to build and nurture the community.",
    dayToDay: "Learn the sport, develop your skills, and join in club activities off the court too.",
    requirements: "", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },

  // ---------------- Intramural Sports (run by UREC) ----------------
  {
    id: "im-basketball", owner: "Ben",
    name: "Intramural Basketball", category: "Intramural Sports",
    interests: ["Fitness", "Games & Social", "Competition"],
    mission: "Recreational basketball league run by University Recreation (UREC).",
    dayToDay: "Usually one game a week in the evening.",
    requirements: "Register a team or join as a free agent.", timeCommitment: "About 1 hour per week", videoUrl: "",
    contact: { name: "UREC Intramural Sports", role: "", email: "", url: "" },
    recruitment: [],
    intramural: { season: "To confirm with UREC", format: "5v5", freeAgents: true, registration: "Through UREC (link to confirm)" },
  },
  {
    id: "im-flag-football", owner: "Ben",
    name: "Intramural Flag Football", category: "Intramural Sports",
    interests: ["Fitness", "Games & Social"],
    mission: "Recreational flag football league run by University Recreation (UREC).",
    dayToDay: "Usually one game a week, with playoffs at the end of the season.",
    requirements: "Register a team.", timeCommitment: "About 1 hour per week", videoUrl: "",
    contact: { name: "UREC Intramural Sports", role: "", email: "", url: "" },
    recruitment: [],
    intramural: { season: "To confirm with UREC", format: "7v7", freeAgents: false, registration: "Through UREC (link to confirm)" },
  },

  // ---------------- Other student organizations (Ben) ----------------
  {
    id: "college-mentors-for-kids", owner: "Ben",
    name: "College Mentors for Kids", category: "Service & Advocacy",
    interests: ["Mentoring", "Service", "Leadership"],
    logo: "img/logos/65833.jpg", photo: "img/photos/org-night-college-mentors.jpg",
    mission: "College Mentors for Kids connects kids to college students through weekly on-campus activities that inspire growth, confidence, and brighter futures.",
    dayToDay: "Evening activities on campus where college students build lasting connections with peers and with kids from the Harrisonburg community. Plenty of leadership positions.",
    requirements: "", timeCommitment: "Weekly evening activities", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "the-overtones", owner: "Ben",
    name: "The Overtones", category: "Arts, Music & Media",
    interests: ["Music & Performance"],
    logo: "img/logos/65785.png", photo: "img/photos/org-night-overtones.jpg",
    mission: "JMU's premier mixed-voices a cappella group, founded in 1997, striving for musical excellence and an inclusive space for every voice type. They welcome new members of all backgrounds, musical and non-musical.",
    dayToDay: "Learning new music, growing as musicians, competing (including a first place at ICCA quarterfinals) and building friendships with a family of 100+ alumni.",
    requirements: "", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "phi-sigma-pi", owner: "Ben",
    name: "Phi Sigma Pi", category: "Academic & Honor Societies",
    interests: ["Academics", "Leadership", "Service"],
    logo: "img/logos/65762.png", photo: "img/photos/org-night-phi-sigma-pi.jpg",
    mission: "The Beta Rho Chapter of Phi Sigma Pi National Honor Fraternity is built on scholarship, leadership and fellowship. Local philanthropy supports Multiple Sclerosis awareness; the national philanthropy is HOBY.",
    dayToDay: "Leadership development, academic support and community service, plus scholarships, career services and alumni connections.",
    requirements: "", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "word-is-born", owner: "Ben",
    name: "Word is Born Writers Society", category: "Arts, Music & Media",
    interests: ["Writing", "Music & Performance", "Games & Social"],
    logo: "img/logos/66025.png",
    mission: "Promoting a culture of creative expression at JMU by building a community of writers across all disciplines, in support of the Furious Flower Poetry Center.",
    dayToDay: "Workshops, prompt nights, free writes, share nights and a semesterly open mic. Poetry, prose and everything in between.",
    requirements: "Open to all writers.", timeCommitment: "Meets Wednesdays at 7:00 PM in Keezell 303", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "board-game-club", owner: "Ben",
    name: "Board Game Club", category: "Special Interest & Social",
    interests: ["Games & Social"],
    logo: "img/logos/65817.png",
    mission: "A space to meet new people, learn new board games, and teach them, as inclusively as possible.",
    dayToDay: "Game nights, members-only events, and a vote on which new games the club buys.",
    requirements: "Dues for full membership (ask on the club Discord).", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
  {
    id: "wisp", owner: "Ben",
    name: "Women In Social sciences and Public service (WISP)", category: "Professional & Pre-Professional",
    interests: ["Leadership", "Service", "Business & Careers"],
    logo: "img/logos/74098.png",
    mission: "Empowering and supporting women pursuing careers in public service, especially in fields where they have been historically underrepresented.",
    dayToDay: "General body meetings, networking events and service opportunities with a community of like-minded women.",
    requirements: "", timeCommitment: "", videoUrl: "",
    contact: contactVia(), recruitment: [],
  },
];

// Upcoming recruitment and meet-the-org events (Donato: add more as they're posted).
// `orgId` links to an org above; `host` is used when the host is not in the list.
const SEED_EVENTS = [
  {
    id: "bi-2260240", type: "Meet the Org", host: "Student Leadership and Involvement",
    title: "Community Tables",
    date: "2026-08-26T08:00:00-04:00", end: "2026-12-11T21:00:00-05:00",
    location: "Location to be announced",
    description: "Student organizations take turns tabling throughout the semester. Stop by to meet members and ask questions.",
  },
  {
    id: "bi-2260625", type: "Meet the Org", orgId: "word-is-born",
    title: "Word is Born General Body Meeting",
    date: "2026-11-18T19:00:00-05:00", end: "2026-11-18T20:15:00-05:00",
    location: "Keezell 303",
    description: "Open to every writer. Come write, share, and meet the society.",
  },
  {
    id: "bi-2261168", type: "Meet the Org", orgId: "wisp",
    title: "WISP General Body Meeting",
    date: "2026-11-23T20:00:00-05:00", end: "2026-11-23T21:00:00-05:00",
    location: "Location to be announced",
    description: "Meet the members of Women In Social sciences and Public service.",
  },
  {
    id: "bi-2260626", type: "Meet the Org", orgId: "word-is-born",
    title: "Word is Born General Body Meeting",
    date: "2026-12-02T19:00:00-05:00", end: "2026-12-02T20:15:00-05:00",
    location: "Keezell 303",
    description: "Open to every writer. Come write, share, and meet the society.",
  },
  {
    id: "bi-2261600", type: "Recruitment", host: "Edith J. Carrier Arboretum",
    title: "Arboretum Ambassadors Interest Meeting",
    date: "2026-12-04T14:30:00-05:00", end: "2026-12-04T15:30:00-05:00",
    location: "Location to be announced",
    description: "Learn about becoming an Arboretum Ambassador at the Edith J. Carrier Arboretum.",
  },
  {
    id: "bi-2261169", type: "Meet the Org", orgId: "wisp",
    title: "WISP General Body Meeting",
    date: "2026-12-07T20:00:00-05:00", end: "2026-12-07T21:00:00-05:00",
    location: "Location to be announced",
    description: "Meet the members of Women In Social sciences and Public service.",
  },
];

// Photos from past Student Org Nights and org fairs.
const GALLERY = [
  { src: "img/photos/cob-org-fair.jpg", caption: "College of Business Student Org & Resource Fair" },
  { src: "img/photos/org-night-pickleball.jpg", caption: "Club Pickleball at JMU Org Night" },
  { src: "img/photos/org-night-phi-sigma-pi.jpg", caption: "Phi Sigma Pi Student Org Night" },
  { src: "img/photos/org-night-overtones.jpg", caption: "The Overtones Student Org Night" },
  { src: "img/photos/org-night-college-mentors.jpg", caption: "College Mentors for Kids Student Org Night" },
];
