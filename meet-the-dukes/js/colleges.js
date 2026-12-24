// JMU's seven colleges, and which organizations relate to each one.
// Matched by our team from each group's own name and mission and the departments listed on jmu.edu
// (December 2026). It means "related to these majors", not "run by this college". Most groups are open
// to every major, and a group can relate to more than one college. Leaders can change theirs when editing.
const COLLEGES = [
  { name: "College of Arts and Letters", short: "Arts and Letters", code: "CAL" },
  { name: "College of Business", short: "Business", code: "COB" },
  { name: "College of Education", short: "Education", code: "COE" },
  { name: "College of Health and Behavioral Studies", short: "Health and Behavioral Studies", code: "CHBS" },
  { name: "College of Integrated Science and Engineering", short: "Integrated Science and Engineering", code: "CISE" },
  { name: "College of Science and Mathematics", short: "Science and Mathematics", code: "CSM" },
  { name: "College of Visual and Performing Arts", short: "Visual and Performing Arts", code: "CVPA" },
];

const COLLEGE_ORGS = {
  // Communication Studies, English, History, Justice Studies, Media Arts and Design, Philosophy and Religion,
  // Political Science, Sociology and Anthropology, World Languages and Cultures, Writing and Rhetoric
  CAL: `american-criminal-justice-association americans-without-lines anthropology-club bridge-jmu creative-media-community
    diplomacy-politics-economics-and-foreign-service-s diplomatic-crisis-simulation-society documentary-production-club
    doghouse-productions francophone-club german-club iris-literature-and-arts-magazine italian-club jmu-debate
    justice-student-association lambda-pi-eta madison-historians madison-legal-scholars medical-spanish-club model-un-club-at-jmu
    moot-court-mock-trial-club phi-alpha-delta phi-alpha-theta-history-honors-society phi-sigma-tau
    public-relations-student-society-of-america sigma-tau-delta slavic-languages-club smad-club sociology-club spanish-club
    sports-broadcasting-creative-video-club study-of-religion-club the-alexander-hamilton-society the-breeze
    the-philosophy-club-of-james-madison-university the-writer-s-nook-a-writing-workshop wisp word-is-born`,
  // Accounting, Computer Information Systems, Economics, Finance, Management, Marketing, Hart School
  // (everything that was listed under "College of Business" is added below)
  COB: `black-wall-street club-management-association-of-america eta-sigma-delta gcfe-student-ambassadors
    international-business-society madison-business-society madison-institute-for-mathematical-finance
    madison-private-equity-collective national-society-of-minorities-in-hospitality professional-conventions-management-association
    sigma-iota-epsilon sigma-rho-mu sport-and-leisure-association-of-madison startup-club women-in-sport-and-recreation-management`,
  // Early, elementary, middle, secondary and special education; Military Science
  COE: `advanced-military-studies-club blooming-classrooms collegiate-virginia-music-educators-association
    community-of-future-secondary-educators future-international-educators kappa-delta-pi
    raising-an-organization-of-trained-educators-r-o-t teach-education-ambassadors`,
  // Communication Sciences and Disorders, Health Sciences, Kinesiology, Nursing, Psychology, Social Work
  CHBS: `american-medical-student-association chbs-student-ambassadors csd-me-mentoring-and-empowering empowerment3
    equity-in-action-committee eta-sigma-gamma health-administration-student-association
    james-madison-university-physician-assistant-stude madison-athletic-training-students-association medical-spanish-club
    national-society-of-black-women-in-medicine national-student-speech-language-hearing-associati nursing-student-association
    nursing-students-without-borders nutrition-and-dietetics-association phi-alpha-social-work-honor-society
    phi-chi-pre-medical-society phi-epsilon-kappa pre-dental-society pre-med-association pre-occupational-therapy-association
    pre-optometry-society pre-physical-therapy-society pre-physician-assistant-club premed-test-prep psi-chi psychology-club
    psychology-service-organization school-psychology-graduate-student-association-spg student-academy-of-audiology
    student-occupational-therapy-association the-social-work-organization the-society-of-pre-pharmacy-students
    women-s-reproductive-health-medicine-society`,
  // Computer Science, Engineering, Geography, Integrated Science and Technology, Intelligence Analysis
  CISE: `alpha-omega-epsilon american-society-of-civil-engineers american-society-of-mechanical-engineers
    competitive-programming-club cyber-defense-club-at-jmu dukedevs future-analyst-association geography-club hispanics-in-stem
    integrated-science-and-technology-honor-society iota-alpha-intelligence-analysis-honor-society madison-aerospace-club
    madison-artificial-intelligence-club madison-tech-society national-society-of-black-engineers robotics-club
    society-of-women-engineers students-for-collection-open-source-unified-tradec theta-tau unix-users-group
    women-in-intelligence-and-national-security women-in-technology`,
  // Biology, Chemistry and Biochemistry, Geology and Environmental Science, Mathematics and Statistics, Physics and Astronomy
  CSM: `alpha-chi-sigma association-of-engineering-geologists-student-chap beta-beta-beta-national-biology-honors-society
    biology-students-of-color dukestats-american-statistical-association-student eta-nu-chapter-of-sge geology-club
    hispanics-in-stem madison-institute-for-mathematical-finance mathematics-and-statistics-club phi-chi-pre-medical-society
    pre-dental-society pre-med-association pre-veterinary-society premed-test-prep society-of-physics-students
    the-association-for-women-in-mathematics-chapter viva-stem`,
  // Art, Design and Art History; Music; Theatre and Dance
  CVPA: `alpha-psi-omega american-string-teachers-association bipoc-of-stad brass-band-club club-music-composition
    collegiate-virginia-music-educators-association dance-theatre double-bass-club double-reed-society flute-club impact
    industrial-designers-society-of-america jmu-opera-guild kappa-kappa-psi kappa-pi-art-art-history-honor-fraternity
    keyboard-association madison-art-historians madison-saxophone-society madison-tech-theatre music-teachers-national-association
    national-organization-of-minority-architects-stude phi-mu-alpha-sinfonia sigma-alpha-iota-gamma-iota spark stratford-players
    student-s-national-association-of-teachers-of-sing tau-beta-sigma the-american-choral-directors-association
    the-american-institute-of-architecture-students trombone-association trumpet-guild`,
};

// "College of Business" used to be a category, which gave one college its own section. It is now a college
// like the other six, and those groups sit in the category that matches what they are.
const FORMER_COLLEGE_CATEGORY = "College of Business";
const COLLEGE_HONOR_SOCIETIES = ["beta-gamma-sigma", "delta-mu-sigma", "mu-kappa-tau"];
function placeInCollege(o) {
  if (o.category !== FORMER_COLLEGE_CATEGORY) return o;
  return {
    ...o,
    category: COLLEGE_HONOR_SOCIETIES.includes(o.id) ? "Academic & Honor Societies" : "Professional & Pre-Professional",
    colleges: [...new Set([...(o.colleges || []), FORMER_COLLEGE_CATEGORY])],
  };
}
(() => {
  const of = {};
  COLLEGES.forEach((c) => COLLEGE_ORGS[c.code].split(/\s+/).filter(Boolean).forEach((id) => (of[id] = of[id] || []).push(c.name)));
  SEED_ORGS.forEach((o) => { o.colleges = of[o.id] || []; Object.assign(o, placeInCollege(o)); });
})();
