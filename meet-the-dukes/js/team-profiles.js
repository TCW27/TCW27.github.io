// Profiles researched by the Meet the Dukes team (Club_Info, Sprint 1).
// These replace the directory text for each organization. Loaded last.
//
// Fields added by the team's profile template (Tui):
//   about           short "who we are" description shown at the top of the profile
//   recruitmentInfo how and when the group recruits, in plain words
//   dues            membership dues, if any
//   social          { label, url } link to the group's social media
//   verified        true once a team member has checked the profile with the org

const TEAM_PROFILES = {
  "madison-consulting-club": {
    about: "A student-run organization dedicated to preparing members for successful careers in the consulting industry. Training programs and hands-on work with local businesses give members the skills to excel in a competitive field.",
    mission: "Empowering aspiring consultants with the experience, network, and tools needed to launch successful careers in the consulting industry.",
    dayToDay: "Weekly meetings developing professional skills and networking.",
    requirements: "Open to all majors.",
    timeCommitment: "2–3 hours a week",
    recruitmentInfo: "Spring 2027 recruitment: applications open Monday, January 25 and are due Saturday, February 6 at 11:59 PM. Come to an info night to meet members first. Interviews are invite only.",
    verified: true,
  },
  "madison-networking-group": {
    about: "JMU's first networking club, dedicated to helping students build lasting professional relationships that lead to mentorship, internships, and career opportunities.",
    mission: "Helping students build professional relationships that open doors to mentorship, internships, and careers.",
    dayToDay: "Guest speakers, networking events, and professional development workshops.",
    requirements: "Open to all majors, with a focus on College of Business students.",
    timeCommitment: "2–3 hours a week",
    recruitmentInfo: "Recruits in the fall. Check the club's Instagram for details.",
  },
  "phi-kappa-psi-fraternity": {
    name: "Phi Kappa Psi (Virginia Theta)",
    council: "Interfraternity Council",
    about: "A social fraternity in JMU's Interfraternity Council, at JMU since 2017, built on brotherhood, service, and academic excellence.",
    mission: "Brotherhood, service to community, academic excellence, respect for the dignity of others, and personal integrity.",
    dayToDay: "Brotherhood events, philanthropy with the Boys and Girls Club, and community service. Members have logged more than 1,100 volunteer hours.",
    requirements: "Membership is through IFC recruitment.",
    recruitmentInfo: "Recruits through IFC rush in the fall and spring. Check the chapter's Instagram for details.",
    verified: true,
  },
  "alpha-phi": {
    name: "Alpha Phi (Theta Iota)",
    council: "Panhellenic Council",
    about: "A sorority in JMU's Panhellenic Council, at JMU since 1990, with more than 200 members committed to sisterhood and service.",
    mission: "Sisterhood, Generosity, Innovation, and Character.",
    dayToDay: "Sisterhood events and philanthropy supporting cardiac care and research.",
    requirements: "Membership is through Panhellenic recruitment.",
    recruitmentInfo: "Recruits through Panhellenic recruitment in the fall and spring. Check the chapter's Instagram for details.",
    dues: "New member dues: $944 in the fall, $381 in the spring.",
    verified: true,
  },
  "asian-student-union": {
    about: "A cultural organization that celebrates and promotes Asian cultures throughout the JMU and Harrisonburg communities.",
    mission: "To spread and embrace Asian culture throughout the JMU and Harrisonburg community.",
    dayToDay: "Cultural events, meeting other students, and learning about different Asian cultures.",
    requirements: "Open to any interested JMU student.",
    recruitmentInfo: "Join any time: join the GroupMe and pay dues to take part in events.",
    dues: "$20 for new members, $15 for returning members.",
    verified: true,
  },
};

// Not in the original directory, so added from the team's research.
SEED_ORGS.push({
  id: "latinx-student-alliance", owner: "Ben",
  name: "Latinx Student Alliance (LSA)", category: "Cultural & Identity",
  interests: ["Culture & Identity", "Service", "Games & Social"],
  logo: "",
  about: "An organization that brings students together to celebrate Latinx cultures, build connections, and promote community involvement.",
  mission: "To promote the importance of Latinx cultures and give JMU students opportunities to learn about and get involved with these cultures, while promoting relationships, charity, and community service.",
  dayToDay: "Cultural events and general body meetings, making connections, community service, and networking with other students.",
  requirements: "Open to interested JMU students.",
  timeCommitment: "", videoUrl: "",
  recruitmentInfo: "Open to interested students. Follow @jmu_lsa on Instagram for updates and membership information.",
  social: { label: "@jmu_lsa on Instagram", url: "https://www.instagram.com/jmu_lsa/" },
  contact: { name: "", role: "", email: "" },
  recruitment: [],
  verified: true,
});

SEED_ORGS.forEach((o) => { if (TEAM_PROFILES[o.id]) Object.assign(o, TEAM_PROFILES[o.id]); });

// ---------------------------------------------------------------------------
// Sprint 2 research: dues (Carlix, Ben), leader contacts and intro videos.
// ---------------------------------------------------------------------------

// Greek chapters not listed in the original directory.
SEED_ORGS.push(
  { id: "phi-gamma-delta", owner: "Carlix", name: "Phi Gamma Delta (Fiji)", category: "Greek Life", council: "Interfraternity Council",
    interests: ["Brotherhood & Sisterhood"], logo: "", about: "A social fraternity at JMU.", mission: "", dayToDay: "",
    requirements: "Membership is through IFC recruitment.", timeCommitment: "", videoUrl: "", contact: { name: "", role: "", email: "" }, recruitment: [] },
  { id: "tau-kappa-epsilon", owner: "Carlix", name: "Tau Kappa Epsilon", category: "Greek Life", council: "Interfraternity Council",
    interests: ["Brotherhood & Sisterhood"], logo: "", about: "A social fraternity at JMU.", mission: "", dayToDay: "",
    requirements: "Membership is through IFC recruitment.", timeCommitment: "", videoUrl: "", contact: { name: "", role: "", email: "" }, recruitment: [] },
);

// Dues the team found. Chapters that don't publish dues are left out.
const TEAM_DUES = {
  // Fraternities
  "beta-upsilon-chi": "New members: $600. Current members: $450.",
  "kappa-sigma-fraternity": "Current members: $600. New member dues not listed.",
  "phi-gamma-delta": "New members: $350. Current members: $600.",
  "pi-kappa-alpha": "New members: $650. Current members: sophomores $550, juniors $450, seniors $350.",
  "pi-kappa-phi": "New members: $750. Current members: sophomores $650, juniors $600, seniors $550.",
  "sigma-alpha-epsilon": "Current members: $725. New member dues not listed.",
  "sigma-nu": "New members: $400. Current members: $575–$800, depending on semester and class year.",
  "sigma-phi-epsilon": "New members: $625. Current members: $575.",
  "tau-kappa-epsilon": "New members: $400. Current members: $800.",
  "theta-chi": "New members: $800. Current members: sophomores $700, juniors $500, seniors $400.",
  // Sororities
  "alpha-delta-pi": "New members: $837.25. Current members: fall $508.25, spring $375.",
  "alpha-phi": "New members: fall $944.13, spring $381. Current members: fall $517.08, spring $380.55.",
  "alpha-sigma-alpha": "New members: $450 per semester. Current members: $450 per semester.",
  "alpha-sigma-tau": "New members: $750. Current members: $550 per semester.",
  "delta-delta-delta": "New members: $816. Current members: $465 per semester.",
  "gamma-phi-beta": "New members: $850. Current members: $566 per semester.",
  "kappa-alpha-theta": "New members: $479 (fall). Current members: fall $479, spring $280.",
  "phi-mu": "New members: fall $749.50, spring $537.77. Current members: fall $425, spring $450.27.",
  "phi-sigma-sigma": "New members: $764 (fall). Current members: $588.",
  "sigma-kappa": "New members: fall $631, spring $616. Current members: fall $375 (spring not listed).",
  "sigma-sigma-sigma": "New members: $635. Current members: fall $485 in the house or $510 out of the house; spring $460 in the house or $485 out of the house.",
  "zeta-tau-alpha": "New members: fall $640, spring $409. Current members: fall $485, spring $409.",
  // Club sports
  "men-s-club-lacrosse": "$450 per semester.",
  "women-s-club-lacrosse": "$450 per semester.",
};

// Presidents the team confirmed.
const TEAM_CONTACTS = {
  "asian-student-union": ["Nicole Hornung", "hornunnm@dukes.jmu.edu"],
  "vietnamese-student-association": ["John Altankhuyag", "altankgj@dukes.jmu.edu"],
  "filipino-americans-at-madison": ["Nisiel Natividad", "nativinx@dukes.jmu.edu"],
  "african-student-organization": ["Arabella O Aboagye", "aboagyao@dukes.jmu.edu"],
  "ethiopian-and-eritrean-student-association": ["Robel D Endalkachew", "endalkrd@dukes.jmu.edu"],
  "south-asian-student-association": ["Krish Rawat", "rawatks@dukes.jmu.edu"],
  "latinx-student-alliance": ["Colin Flaherty", "flahercp@dukes.jmu.edu"],
  // Added Dec 7 (names spelled as on the chapters' official JMU pages)
  "sigma-nu": ["Ian Wofford", "ilhwofford@gmail.com", "Chapter contact"],
  "sigma-alpha-epsilon": ["Mason Vacca", "masonvacca8@gmail.com", "Chapter president"],
  "kappa-alpha-theta": ["Claire Elliot", "kaoetarhopresident@gmail.com", "Chapter president"],
  "sigma-kappa": ["Charlotte Fiore", "charmf15@gmail.com", "Chapter president"],
  "madison-consulting-club": ["Sarah Fila", "filase@dukes.jmu.edu", "President"],
  "alpha-phi": ["Allie Dulaney", "dulanead@dukes.jmu.edu", "Chapter president"],
  "basketball-men-s": ["Ben Hall", "hall2bs@dukes.jmu.edu", "President"],
};

// Intro videos shared by the clubs (Google Drive, shared by link).
const TEAM_VIDEOS = {
  "asian-student-union": "https://drive.google.com/file/d/1AmRdEFixTM7Erc1IUvdCfIxHLQ3LMxcC/view",
  "latinx-student-alliance": "https://drive.google.com/file/d/1Ktpu7ZFmixBnep4Knu46vRviy0p9TFsK/view",
};

// Intro videos sent to us directly, stored in the site's videos/ folder so they play without internet.
const TEAM_VIDEO_FILES = {
  "men-s-club-lacrosse": ["videos/mens-club-lacrosse.mp4", "videos/mens-club-lacrosse-poster.jpg"],
  "basketball-men-s": ["videos/mens-club-basketball.mp4", "videos/mens-club-basketball-poster.jpg", "portrait"],
};

SEED_ORGS.forEach((o) => {
  if (TEAM_VIDEO_FILES[o.id]) [o.videoFile, o.videoPoster, o.videoShape] = TEAM_VIDEO_FILES[o.id];
  if (TEAM_DUES[o.id]) o.dues = TEAM_DUES[o.id];
  if (TEAM_CONTACTS[o.id]) {
    const [name, email, role = "President"] = TEAM_CONTACTS[o.id];
    o.contact = { name, role, email };
    o.verified = true;
  }
  if (TEAM_VIDEOS[o.id]) o.videoUrl = TEAM_VIDEOS[o.id];
});

// Madison Consulting Club spring 2027 recruitment events (from the club's recruitment timeline).
SEED_EVENTS.push(
  { id: "mcc-27-org-night", type: "Meet the Org", orgId: "madison-consulting-club", title: "Madison Consulting Club at Student Org Night",
    date: "2027-01-26T17:00:00-05:00", end: "2027-01-26T21:00:00-05:00", location: "Location to be announced",
    description: "Find the Madison Consulting Club table at Student Org Night and meet current members." },
  { id: "mcc-27-cob-fair", type: "Meet the Org", orgId: "madison-consulting-club", title: "Madison Consulting Club at the CoB Student Org Fair",
    date: "2027-01-27T12:00:00-05:00", location: "Location to be announced",
    description: "Stop by the club's table at the College of Business Student Org Fair." },
  { id: "mcc-27-info-1", type: "Recruitment", orgId: "madison-consulting-club", title: "Madison Consulting Club Info Night #1",
    date: "2027-01-28T19:00:00-05:00", location: "Room to be announced",
    description: "Learn what the club does, how recruitment works and how to apply." },
  { id: "mcc-27-info-2", type: "Recruitment", orgId: "madison-consulting-club", title: "Madison Consulting Club Info Night #2",
    date: "2027-02-02T19:00:00-05:00", location: "Room to be announced",
    description: "A second chance to meet members and ask about the application." },
  { id: "mcc-27-interactive", type: "Recruitment", orgId: "madison-consulting-club", title: "Madison Consulting Club Interactive Event #3",
    date: "2027-02-04T19:00:00-05:00", location: "Room to be announced",
    description: "A hands-on recruitment event before applications close on February 6." },
);

// Men's Club Lacrosse: details from UREC's official club page
// (jmu.edu/recreation/sports/sport-clubs/clubs/menslacrosse.shtml). Tryout and event dates
// for spring 2027 are DEMO placeholders until the club confirms them.
Object.assign(SEED_ORGS.find((o) => o.id === "men-s-club-lacrosse") || {}, {
  about: "A men's sport club with about 60 active members, competing in the Men's Collegiate Lacrosse Association (MCLA). The competitive season is in the spring, and the team keeps practicing, scrimmaging and playing games in the fall.",
  mission: "To compete at the highest level of collegiate club lacrosse and build leadership and other important team-building skills within our members.",
  dayToDay: "Practices 3–4 days a week, about 2 hours each. The team plays 2–3 games in the fall and 12 in the spring, travels to away games, and builds friendships off the field.",
  requirements: "Tryouts are required. The club holds four days of tryouts at the start of each semester, with several chances to try out if one conflicts with class.",
  timeCommitment: "3–4 practices a week (about 2 hours each), plus games",
  dues: "$500 per semester, covering game fees, equipment and travel.",
  league: "Men's Collegiate Lacrosse Association (MCLA)",
  members: "About 60",
  highlights: [
    "2021–22: went 7–2 in its first MCLA season and qualified for the conference playoffs",
    "2018–19: 10–2 record and ranked second in the NCLL",
    "2016–17: ranked second in the NCLL and reached championship weekend",
  ],
  recruitmentInfo: "Tryouts are held over four days at the start of each semester. Bring your stick and gear, and follow @jmumenslacrosse for exact times and locations.",
  recruitment: [
    { label: "Spring tryouts begin (tentative)", date: "2027-01-25T19:00:00-05:00", note: "Four days of drills and scrimmages" },
    { label: "Last day of tryouts (tentative)", date: "2027-01-28T19:00:00-05:00" },
    { label: "Spring season opener (tentative)", date: "2027-02-20T13:00:00-05:00", allDay: true },
  ],
  social: { url: "https://www.instagram.com/jmumenslacrosse/", label: "@jmumenslacrosse" },
  contact: { name: "Will Hart", role: "President", email: "hartwb@dukes.jmu.edu" },
  altContact: { label: "UREC Sport Clubs office", email: "urec@jmu.edu" },
  photos: ["img/photos/mens-lacrosse-1.jpg", "img/photos/mens-lacrosse-2.jpg", "img/photos/mens-lacrosse-3.jpg", "img/photos/mens-lacrosse-4.jpg", "img/photos/mens-lacrosse-5.jpg"],
  verified: true,
});
SEED_EVENTS.push(
  { id: "mlax-27-org-night", type: "Meet the Org", orgId: "men-s-club-lacrosse", title: "Meet Men's Club Lacrosse at Student Org Night",
    date: "2027-01-26T17:00:00-05:00", end: "2027-01-26T21:00:00-05:00", location: "Location to be announced",
    description: "Stop by the lacrosse table to meet players and ask about tryouts." },
  { id: "mlax-27-tryouts", type: "Recruitment", orgId: "men-s-club-lacrosse", title: "Men's Club Lacrosse Spring Tryouts (tentative)",
    date: "2027-01-25T19:00:00-05:00", end: "2027-01-28T21:00:00-05:00", location: "Location to be announced",
    description: "Four evenings of drills and scrimmages. Come to as many as you can; bring your stick and gear." },
);

// Men's Basketball: details from UREC's official club page (jmu.edu/recreation/sports/sport-clubs/clubs/mensbasketball.shtml).
Object.assign(SEED_ORGS.find((o) => o.id === "basketball-men-s") || {}, {
  about: "A competitive men's club basketball team of 20–25 players, and the 2024 NCBBA National Champions. The team plays in the National Club Basketball Association, which has more than 150 teams; its division is nine Virginia schools.",
  mission: "To keep playing organized basketball at a very competitive level, with the goal of winning the Club Basketball National Championship, while helping out in the community and representing JMU well.",
  dayToDay: "The season runs through both semesters. The team hosts home tournaments at UREC each semester, travels to other schools for tournaments, and plays the regional and national tournaments in the spring. Members also help with fundraising and community service around campus.",
  requirements: "Tryouts are held each fall at UREC. You need to be able to play at a high level and be willing to help with the club's fundraising and community service.",
  timeCommitment: "Practices 2–3 times a week, with games about every other week",
  dues: "$250–350 per year.",
  league: "National Club Basketball Association (NCBBA)",
  members: "20–25",
  highlights: [
    "2024: NCBBA National Champions",
    "2023: ranked #2 in the country and won the regional tournament",
    "2019: regional tournament champions and JMU Invitational champions",
    "2015–16: reached the national championship game",
    "2007–08: UREC Sport Club of the Year",
  ],
  recruitmentInfo: "Tryouts are held each fall at UREC. Follow @jmuclubbasketball on Instagram for tryout dates.",
  social: { url: "https://www.instagram.com/jmuclubbasketball/", label: "@jmuclubbasketball" },
  altContact: { label: "UREC Sport Clubs office", email: "urec@jmu.edu" },
  verified: true,
});

// Alpha Phi: completed from the chapter's official Fraternity & Sorority Life page
// (jmu.edu/osl/fsl/greek-organizations/alpha-phi.shtml) and FSL's time-and-cost guidance.
Object.assign(SEED_ORGS.find((o) => o.id === "alpha-phi") || {}, {
  council: "Panhellenic Council",
  established: "1990",
  founded: "1872",
  requirements: "Join through Panhellenic sorority recruitment, a structured process each fall. If the chapter still has openings afterward, it may hold continuous open bidding events. Register through JMU Fraternity & Sorority Life.",
  timeCommitment: "Weekly chapter meetings, plus a weekly new member meeting during the new member period (no longer than 8 weeks), and sisterhood and philanthropy events",
  recruitmentInfo: "Alpha Phi recruits through Panhellenic formal recruitment each fall. Registration opens over the summer and closes in early September; after that, watch for continuous open bidding. Questions go to Fraternity & Sorority Life at fsl@jmu.edu.",
  gpa: "3.26 chapter GPA",
  highlights: [
    "2025: Outstanding Educational Program award",
    "2024: Gold for Excellence in Member Development, and Gold for Excellence in Philanthropy and Service",
    "In good standing with the university",
  ],
});
