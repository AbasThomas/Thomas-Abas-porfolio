// Projects, links and facts. Edit here, not in the components.

export const person = {
  name: "Thomas Abas",
  email: "Abasienyenethomas2@gmail.com",
  resume: "/Thomas%20Resume.pdf",
  resumeName: "Thomas Abas Resume.pdf",
};

export const work = [
  {
    id: "oracle",
    name: "ORACLE",
    line: "Put a decision on trial before you make it.",
    about:
      "Five specialist agents investigate your decision. Two of them attack what the others found, a Judge rules on what survives, and a Simulator maps where it could lead.",
    hard: "Language models are poor at arithmetic, so mine never do any. They propose assumptions, and a deterministic engine works out revenue, costs and break-even. When the evidence runs out, “insufficient evidence” is a real verdict.",
    stack: "Next.js, NestJS, PostgreSQL, Zod, and a router across Gemini, Groq and Hugging Face",
    status: "Live. The backend sleeps when idle, so give the first request a minute.",
    links: [
      { label: "Put a decision on trial", href: "https://web-nu-sepia-16.vercel.app" },
      { label: "Read the source", href: "https://github.com/AbasThomas/oracle" },
    ],
    image: { src: "/work/oracle.webp", w: 1600, h: 823, alt: "ORACLE's debate view: seven agents seated around a table with the transcript beside them" },
  },
  {
    id: "timeshift",
    name: "TimeShift",
    line: "Test tomorrow, today.",
    about:
      "A trial that expires in fourteen days normally takes fourteen days to test. TimeShift gives an app a virtual clock, so months of events and outages play out in moments.",
    hard: "Making the future repeatable. A virtual clock, an ordered event queue and a seeded random generator mean the same seed causes the same failures on every run.",
    stack: "TypeScript, NestJS, Next.js, and a pnpm monorepo with an SDK and a command line tool",
    status: "In development. The SDK, API and dashboard run locally today.",
    links: [{ label: "Read the source", href: "https://github.com/AbasThomas/timeshift" }],
  },
  {
    id: "passmark",
    name: "Passmark",
    line: "Exam prep for Nigerian students.",
    about:
      "I founded Passmark to help students get ready for JAMB, WAEC, NECO and Post-UTME, with past questions, timed mocks and a tutor that explains answers in English or Pidgin.",
    hard: "The mocks follow the layout and timing of the real computer-based test, and the whole thing has to keep working on a phone with no data.",
    stack: "Next.js, TypeScript and Flutter",
    status: "Live on the web, with an Android beta.",
    links: [{ label: "Visit Passmark", href: "https://passmark.live/" }],
    image: { src: "/work/passmark.webp", w: 1600, h: 785, alt: "Passmark home page with the headline Hit Your Passmark" },
  },
  {
    id: "envvy",
    name: "Envvy",
    line: "Version control for the file you must never commit.",
    about:
      "Back up a .env file, roll it back, or share it with a teammate, from the web or with commands that feel like Git.",
    hard: "Secrets are encrypted with AES-256-GCM, with an optional zero-knowledge mode, and still support history, diffs, rollback and four levels of access.",
    stack: "Next.js, Prisma, Supabase, Paystack, and a Node.js command line tool",
    status: "Live and open source.",
    links: [
      { label: "Visit Envvy", href: "https://envvy.vercel.app/" },
      { label: "Read the source", href: "https://github.com/AbasThomas/envvy" },
    ],
    image: { src: "/work/envvy.webp", w: 1600, h: 803, alt: "Envvy home page with the headline Secure Your Secrets, Envy the Ease" },
  },
  {
    id: "eventping",
    name: "Eventping",
    line: "Reminders where people already talk.",
    about: "Create an event, manage the guest list, check people in at the door, and nudge them on the apps they actually open.",
    hard: "One reminder, many channels. A scheduler hands each message to a dispatcher that speaks WhatsApp, Telegram, Discord and Gmail.",
    stack: "Java 21, Spring Boot, a Node.js WhatsApp bot, and Next.js",
    links: [{ label: "Read the source", href: "https://github.com/AbasThomas/eventping" }],
    image: { src: "/work/eventping.webp", w: 1600, h: 755, alt: "Eventping home page" },
  },
  {
    id: "talentforge",
    name: "Talentforge",
    line: "Résumé scoring and hiring in one place.",
    about: "An applicant tracker that reads résumés, scores them against the role, and checks job posts for biased wording.",
    hard: "Reading and scoring a résumé is slow, so each one runs as a background task, and every score is kept so a recruiter can see how it changed.",
    stack: "Java, Spring Boot, PostgreSQL, Apache Tika, and a language model served through Ollama",
    links: [],
    image: { src: "/work/talentforge.webp", w: 1600, h: 757, alt: "Talentforge home page" },
  },
];

export const habits = [
  {
    rule: "Let the machine say it doesn’t know.",
    seenIn: ["oracle"],
    proof: "ORACLE’s judge can rule “insufficient evidence”, and its researcher marks claims it couldn’t source.",
  },
  {
    rule: "Same input, same answer.",
    seenIn: ["timeshift", "oracle"],
    proof: "TimeShift’s outages come from a seed. ORACLE’s numbers come from an engine, never from a model.",
  },
  {
    rule: "Assume the connection will drop.",
    seenIn: ["passmark", "oracle"],
    proof: "Passmark works offline. ORACLE saves every step and picks up where it stopped.",
  },
  {
    rule: "Build in someone who disagrees.",
    seenIn: ["oracle"],
    proof: "Two of ORACLE’s agents exist only to attack what the others found.",
  },
];

export const experiments = [
  {
    name: "Passport batch processor",
    about: "Two hundred registration forms in, a ZIP of clean passport photos out, with every original filename kept.",
    href: "https://github.com/AbasThomas/passport-batch-processor",
    action: "Source",
  },
  {
    name: "Unibridge",
    about: "A virtual campus for Nigerian universities. It summarises lectures and translates them to Yoruba or Pidgin.",
    href: "https://unibridge-rust.vercel.app/",
    action: "Visit",
  },
  { name: "Medblock", about: "A proposal for medical records patients control, with every change verified on a blockchain." },
  { name: "Blox", about: "Import your work once and get a portfolio, a résumé and a site to publish.", href: "https://github.com/AbasThomas/blox", action: "Source" },
  { name: "Campus Connect", about: "College events with search, filters and registration.", href: "https://campus-connect-hazel-eight.vercel.app", action: "Visit" },
  { name: "Hudson Furnishings", about: "A furniture shop with a live catalogue and order tracking.", href: "https://hudson-furnishings-chi.vercel.app", action: "Visit" },
];

export const record = [
  { when: "2025 to now", what: "Founder and lead engineer", where: "Blox" },
  { when: "2024 to 2026", what: "Diploma in software engineering", where: "Aptech Learning, Nigeria" },
  { when: "2024 to 2025", what: "Frontend engineer", where: "Alte By Greene" },
  { when: "2023 to now", what: "Full-stack developer", where: "Freelance and open source" },
];

export const toolbox =
  "TypeScript, JavaScript, Python, Java, C and C#. Next.js, React, Angular, React Native and Flutter. NestJS, Node.js, Spring Boot and Django. PostgreSQL, MySQL, MongoDB, Firebase and Supabase. Docker, Git and Figma.";

export const socials = [
  { name: "GitHub", href: "https://github.com/AbasThomas" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/thomas-abasienyene-791092428/" },
  { name: "X", href: "https://x.com/Thomas_TheGuy" },
  { name: "Substack", href: "https://substack.com/@thomastheguy" },
  { name: "Instagram", href: "https://www.instagram.com/thomastheguy0/" },
  { name: "TikTok", href: "https://www.tiktok.com/@thomasabas" },
];
