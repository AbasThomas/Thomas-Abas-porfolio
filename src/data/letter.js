// Every word and link on the site. Edit here, not in the components.

export const person = {
  name: "Thomas Abas",
  email: "Abasienyenethomas2@gmail.com",
  resume: "/Thomas%20Resume.pdf",
  resumeName: "Thomas Abas Resume.pdf",
};

export const chapters = [
  { id: "arrival", label: "The envelope" },
  { id: "introduction", label: "Hello" },
  { id: "work", label: "Side projects" },
  { id: "experience", label: "Work" },
  { id: "habits", label: "How I work" },
  { id: "offclock", label: "Off the clock" },
  { id: "films", label: "Films" },
  { id: "hackathons", label: "Hackathons" },
  { id: "contact", label: "Write back" },
];

/* Every project. The ones named in `route` are the stops the plane makes, in that order;
   all of them are on the All projects page. A project can leave out anything it doesn't have. */
const route = ["oracle", "pennypal", "timeshift", "snapid", "bolapsd", "davetheoracle", "danitheegreatt", "egertton", "zaylevelten"];
export const projects = [
  {
    id: "oracle",
    mark: "Live",
    kind: "Product",
    name: "ORACLE",
    line: "Put a decision on trial before you make it.",
    about:
      "You bring a decision you can’t stop thinking about. A room of AI specialists looks into it, and two of them are there only to pick holes. A Judge rules on whatever survives, then a Simulator maps where it could lead.",
    hard: "Language models are poor at arithmetic, so mine never do any. They suggest the assumptions, and an ordinary engine does the sums, the same way every time. And when the evidence runs out, the Judge is allowed to say so.",
    stack: "Next.js, NestJS, PostgreSQL, Zod, and a router across Gemini, Groq and Hugging Face",
    status: "Live.",
    links: [
      { label: "Put a decision on trial", href: "https://oracle.thomasabas.cv" },
      { label: "Read the source", href: "https://github.com/AbasThomas/oracle" },
    ],
    image: { src: "/assets/work/oracle-hero.webp", w: 1890, h: 936, alt: "ORACLE’s opening screen: the question Should we raise prices by 20%? beside a silver sphere" },
    part: "I designed and built all of it, from the agents and the arithmetic engine to the interface.",
    more: [
      { src: "/assets/work/oracle.webp", w: 1600, h: 823, alt: "The debate view: seven agents seated around a table with the transcript beside them", text: "They sit round a table and argue. You can listen." },
      { src: "/assets/work/oracle-investigate.webp", w: 1600, h: 823, alt: "The investigation view, with each agent’s findings arranged around the decision", text: "Five specialists file their findings." },
      { src: "/assets/work/oracle-verdict.webp", w: 1600, h: 823, alt: "The Judge’s ruling: proceed with conditions", text: "The Judge rules, and says what holds the ruling back." },
      { src: "/assets/work/oracle-futures.webp", w: 1600, h: 900, alt: "Three futures branching from a baseline, with a chart of profit over twelve months", text: "Change one number and a new future branches off." },
    ],
    film: true,
  },
  {
    id: "pennypal",
    kind: "Hackathon",
    mark: "Android app",
    name: "PennyPal",
    line: "Make every naira count.",
    about: "A money app for students. Log what comes in, see where it goes, set a budget for the month, save for what’s next, and ask the assistant when you’re stuck.",
    stack: "Flutter, Firebase and an AI assistant running on Groq",
    status: "Built for Techwiz. The website is live.",
    links: [
      { label: "Visit PennyPal", href: "https://pennypal.thomasabas.cv" },
      { label: "Read the source", href: "https://github.com/AbasThomas/pennypal-techwiz-app" },
    ],
    image: { src: "/assets/work/pennypal-hero.webp", w: 1890, h: 936, alt: "PennyPal’s website: Make every naira count, around a phone showing the app" },
  },
  {
    id: "timeshift",
    mark: "In development",
    kind: "Developer tool",
    name: "TimeShift",
    line: "Test tomorrow, today.",
    about:
      "If your free trial expires in fourteen days, testing it properly takes fourteen days. TimeShift gives your app a pretend clock, so months of charges, retries and outages go by in moments.",
    hard: "A future you can only visit once is no use for fixing bugs. With one clock, one ordered queue and one random seed, the same disaster happens on cue, every run.",
    stack: "TypeScript, NestJS, Next.js, and a pnpm monorepo with an SDK and a command line tool",
    status: "In development. The SDK, API and dashboard run locally today.",
    film: true,
    links: [{ label: "Read the source", href: "https://github.com/AbasThomas/timeshift" }],
    image: { src: "/assets/work/timeshift-hero.webp", w: 1890, h: 936, alt: "TimeShift’s home page: Test tomorrow. Today. inside a large purple dial with events marked around it" },
    part: "I designed and built all of it: the engine, the scheduler, the fault injection, the SDK, the command line tool and the dashboard.",
  },
  {
    id: "snapid",
    kind: "Product",
    mark: "Live",
    name: "SnapID",
    line: "Clean passport photos, in bulk.",
    about: "Somebody has a stack of registration forms, each with a passport photo stapled to it, and needs every photo out, straight and on a clean background. SnapID does the whole stack at once and keeps every original filename.",
    hard: "The photo is a print, on a form, shot at an angle. So it finds the face first, then searches outwards for the four edges of the print, and takes the camera’s angle back out. The online version does it all in your browser, so nothing is uploaded.",
    stack: "Python, Node.js, Fastify and image models",
    status: "Live, and free for anyone to use.",
    links: [
      { label: "Try SnapID", href: "https://snapid.thomasabas.cv" },
      { label: "Read the source", href: "https://github.com/AbasThomas/passport-batch-processor" },
    ],
    image: { src: "/assets/work/snapid-hero.webp", w: 1464, h: 725, alt: "SnapID’s home screen: Clean passport photos, in bulk, beside a student form with an illustrated photo" },
  },
  {
    id: "bolapsd",
    kind: "Concept",
    mark: "Unofficial concept",
    name: "BOLAPSD",
    line: "A streetwear label, as a film you can walk through.",
    about: "An unofficial concept for the Nigerian streetwear brand. There’s a fitting room that shuffles outfits, a metal emblem you can turn, a lookbook, and a beat machine, because the founder made beats before he made clothes.",
    status: "An unofficial concept. Nothing is sold there.",
    links: [{ label: "Walk through it", href: "https://bolapsd.thomasabas.cv" }],
    image: { src: "/assets/work/bolapsd-hero.webp", w: 1890, h: 936, alt: "The BOLAPSD concept’s opening scene: a model in the Red League Polo against green light" },
  },
  {
    id: "davetheoracle",
    kind: "Artist site",
    mark: "Live",
    name: "Dave The Oracle",
    line: "A home for a Lagos rapper’s records.",
    about: "A website for the rapper and singer Dave The Oracle. You start on a rooftop at night, go into the booth, flip through the records and end on the credits, with previews you can play all the way down.",
    stack: "Astro, GSAP and Lenis",
    links: [
      { label: "Step inside", href: "https://davetheoracle.thomasabas.cv" },
      { label: "Read the source", href: "https://github.com/AbasThomas/davetheoracle" },
    ],
    image: { src: "/assets/work/davetheoracle-hero.webp", w: 1890, h: 936, alt: "Dave The Oracle’s website: his name in large orange letters around him, over a city at night" },
  },
  {
    id: "danitheegreatt",
    kind: "Artist site",
    mark: "Live",
    name: "DaniTheeGreatt",
    line: "A rapper’s story, set in stones.",
    about: "A website for the Lagos rapper DaniTheeGreatt. Every picture is set in tens of thousands of stones on black velvet. They catch the light as your cursor moves, and pour into the next picture as you scroll. His twelve releases sit on the face of a clock, and OJAKWU, the record he and his brother Dave made in memory of their father, has a page of its own.",
    stack: "React, TypeScript, Lenis and raw WebGL2",
    links: [
      { label: "See it set", href: "https://danitheegreatt.thomasabas.cv" },
      { label: "Read the source", href: "https://github.com/AbasThomas/dani" },
    ],
    image: { src: "/assets/work/danitheegreatt-hero.webp", w: 1890, h: 936, alt: "DaniTheeGreatt’s website: his name in two lines of white stones on black, with him standing between them" },
  },
  {
    id: "egertton",
    kind: "Artist site",
    mark: "Live",
    name: "Egertton",
    line: "Eight letters, eight hand signs.",
    about: "A website for Egertton, a singer, rapper and producer from Benin City. Bats land as the word Obokhian, which means welcome in Bini, and his glasses light up. You can spin the masquerade and make it dance, spray-paint the wall, and play every release. His varsity jacket does itself up at the end.",
    stack: "TypeScript, GSAP, Lenis and WebGL2",
    links: [
      { label: "Obokhian, come in", href: "https://egertton.thomasabas.cv" },
      { label: "Read the source", href: "https://github.com/AbasThomas/egertton" },
    ],
    image: { src: "/assets/work/egertton-hero.webp", w: 1890, h: 936, alt: "Egertton’s website: the word Obokhian in large cream letters behind him, in a red varsity jacket and red glasses with both palms up" },
  },
  {
    id: "zaylevelten",
    kind: "Concept",
    mark: "Unofficial concept",
    name: "Zaylevelten",
    line: "The whole site takes its light from the record that’s on.",
    about: "An unofficial site for the artist Zaylevelten. Pick a record and the stage lights change to match it. Hold the button down and the song drops. Every show, record and video is there, night by night.",
    stack: "React, TypeScript, Three.js and GSAP",
    status: "An unofficial concept, not commissioned or endorsed by him or his team.",
    links: [
      { label: "Hold for the drop", href: "https://zaylevelten.thomasabas.cv" },
      { label: "Read the source", href: "https://github.com/AbasThomas/zaylevelten" },
    ],
    image: { src: "/assets/work/zaylevelten-hero.webp", w: 1890, h: 936, alt: "The Zaylevelten concept: his name in large white letters across a black and white photograph of him on stage" },
  },
  {
    id: "envvy",
    mark: "Live",
    kind: "Developer tool",
    name: "Envvy",
    line: "Version control for the file you must never commit.",
    about:
      "Every project has one file full of secrets, and it usually travels by chat message. Envvy backs it up, rolls it back and shares it safely, from the web or with commands that feel like Git.",
    hard: "Everything is encrypted with AES-256-GCM, with a zero-knowledge mode if you’d rather I couldn’t read it either. History, diffs, rollback and four levels of access still have to work on top.",
    stack: "Next.js, Prisma, Supabase, Paystack, and a Node.js command line tool",
    status: "Live and open source.",
    links: [
      { label: "Visit Envvy", href: "https://envvy.vercel.app/" },
      { label: "Read the source", href: "https://github.com/AbasThomas/envvy" },
    ],
    image: { src: "/assets/work/envvy.webp", w: 1600, h: 803, alt: "Envvy home page with the headline Secure Your Secrets, Envy the Ease" },
    part: "The web dashboard and the Git-like command line tool are both mine.",
  },
  {
    id: "campusconnect", kind: "Hackathon", name: "Campus Connect", line: "College events with search, filters and registration.",
    about: "A site where a college’s events live in one place: search them, filter them, sign up. Built for Techwiz, the competition run by Aptech, where it earned an honourable mention.",
    stack: "React and JavaScript", links: [{ label: "Visit Campus Connect", href: "https://campus-connect-hazel-eight.vercel.app" }],
    image: { src: "/assets/small/campus.webp", w: 1200, h: 600, alt: "Campus Connect home page" },
  },
  {
    id: "unibridge", kind: "Hackathon", name: "Unibridge", line: "A virtual campus for Nigerian universities.",
    about: "It summarises lectures, translates them to Yoruba or Pidgin, and checks in on how you’re doing. Built for my university’s hackathon, where it came third and won best UI and interface.",
    stack: "Next.js, Supabase and Hugging Face models", links: [{ label: "Visit Unibridge", href: "https://unibridge-rust.vercel.app/" }],
    image: { src: "/assets/small/unibridge.webp", w: 1200, h: 600, alt: "Unibridge home page" },
  },
  {
    id: "medblock", kind: "Hackathon", name: "Medblock", line: "Medical records that patients control.",
    about: "A proposal for health records that belong to the patient, with every change verified on a blockchain. Built for a Cardano hackathon, and 2.25 points away from the summit.",
    links: [{ label: "Visit Medblock", href: "https://medblock-app.web.app/" }],
    image: { src: "/assets/small/medblock.webp", w: 1200, h: 600, alt: "Medblock home page" },
  },
  {
    id: "eventping",
    kind: "Product",
    name: "Eventping",
    line: "Reminders where people already talk.",
    about: "Nobody misses a party because the invitation was ugly. They miss it because they forgot. Eventping runs the guest list and the door, and nudges people on the apps they actually open.",
    hard: "One reminder has to come out as four. A scheduler hands each message to a dispatcher that speaks WhatsApp, Telegram, Discord and Gmail.",
    stack: "Java 21, Spring Boot, a Node.js WhatsApp bot, and Next.js",
    links: [{ label: "Read the source", href: "https://github.com/AbasThomas/eventping" }],
    image: { src: "/assets/work/eventping.webp", w: 1600, h: 755, alt: "Eventping home page" },
    part: "Full-stack developer. I built the event organising, the reminders on every channel, and check-in at the door.",
  },
  {
    id: "talentforge",
    kind: "Product",
    name: "Talentforge",
    line: "Résumé scoring and hiring in one place.",
    about: "It reads résumés, scores them against the role, and then turns around and checks the job post itself for biased wording.",
    hard: "Reading a résumé properly is slow, so each one is scored in the background. Every score is kept, so a recruiter can see what changed and when.",
    stack: "Java, Spring Boot, PostgreSQL, Apache Tika, and a language model served through Ollama",
    links: [],
    image: { src: "/assets/work/talentforge.webp", w: 1600, h: 757, alt: "Talentforge home page" },
    part: "Full-stack developer. I built the résumé analysis and scoring, and posting a job to LinkedIn or Upwork in one click.",
  },
  {
    id: "passmark",
    mark: "Live",
    kind: "Product",
    name: "Passmark",
    line: "Exam prep for Nigerian students.",
    about:
      "For students facing JAMB, WAEC, NECO and Post-UTME. Past questions, timed mocks, and a tutor that will explain the answer again in Pidgin if English isn’t landing.",
    hard: "It has to feel like the real computer-based test, clock and all. And it has to keep working on a phone that has run out of data.",
    stack: "Next.js, TypeScript and Flutter",
    status: "Live on the web, with an Android beta.",
    links: [{ label: "Visit Passmark", href: "https://passmark.live/" }],
    image: { src: "/assets/work/passmark.webp", w: 1600, h: 785, alt: "Passmark home page with the headline Hit Your Passmark" },
    part: "Full-stack developer. I built the computer-based tests, the live scoring, and the progress tracking and analytics behind them.",
  },
  {
    id: "blox", kind: "Product", name: "Blox", line: "Your work, turned into a portfolio.",
    about: "A platform that takes your work once and turns it into a portfolio, a résumé and a site you can publish.",
    part: "I worked out how language models plug in, for skill-gap analysis and search optimisation, and built publishing to custom domains.",
    links: [{ label: "Visit Blox", href: "https://bloxplatform.org/" }],
    image: { src: "/assets/small/blox.webp", w: 1200, h: 604, alt: "Blox home page" },
  },
  {
    id: "hudson", kind: "Earlier", name: "Hudson Furnishings", line: "A furniture shop with a live catalogue and order tracking.",
    about: "A furniture shop with secure sign-in, a live catalogue, order tracking and a dashboard behind it.",
    stack: "React, Tailwind CSS and Firebase", links: [{ label: "Visit the shop", href: "https://hudson-furnishings-chi.vercel.app" }],
    image: { src: "/assets/small/furniture.webp", w: 1200, h: 600, alt: "Hudson Furnishings home page" },
  },
  {
    id: "hospital", kind: "Earlier", name: "Hospital management", line: "Patients, appointments, staff and billing, on a desktop.",
    about: "A desktop application for patient records, appointments, staff and billing.",
    stack: "Java, JavaFX and MySQL", links: [],
  },
];
export const work = route.map((id) => projects.find((p) => p.id === id));

export const habits = [
  { rule: "Let the machine say it doesn’t know.", proof: "ORACLE’s judge can rule “insufficient evidence”, and its researcher marks any claim it couldn’t source." },
  { rule: "Same input, same answer.", proof: "TimeShift’s outages come from a seed, so a failure found once can be found again." },
  { rule: "Don’t take what you don’t need.", proof: "SnapID cleans your photos inside your own browser. Nothing is uploaded." },
  { rule: "Always leave a way back.", proof: "Every version in Envvy is kept, so any change to a secret can be undone." },
];

/* Professional work, newest first. Anything that is missing is simply not shown.
   The clipped cards with the logos are in components/Clipped.jsx, matched by `org`. */
export const experience = [
  {
    org: "pxxl.app", href: "https://pxxl.app",
    about: "A cloud platform for putting apps, databases and domains online.",
    roles: [{ role: "Frontend developer", from: "2026", to: "now" }],
  },
  {
    org: "AfriStay Global", href: "https://www.afristayglobal.com",
    about: "A place to book hotels across Africa.",
    roles: [{ role: "Developer", from: "2026", to: "now" }, { role: "Social media manager", from: "2026", to: "now" }],
  },
  {
    org: "Alte By Greene", roles: [{ role: "Frontend engineer", from: "2024", to: "2025" }],
    duties: "I looked after the interface: responsive, accessible components in React and JavaScript, kept fast.",
    did: ["Turned finished designs into working pages, side by side with the designers and the backend developers."],
  },
];
export const education = { what: "Diploma in software engineering", where: "Aptech Learning, Nigeria", when: "2024 to 2026" };

export const toolbox = [
  { name: "Languages", items: "Java, C, C#, TypeScript, JavaScript, Python" },
  { name: "Interfaces", items: "Next.js, React, Angular, React Native, Flutter, Tailwind CSS, GSAP, Three.js" },
  { name: "Backends", items: "NestJS, Node.js, Spring Boot, Django, Firebase Functions" },
  { name: "Data", items: "PostgreSQL, MySQL, MongoDB, Firestore, Supabase" },
  { name: "Everything around it", items: "Docker, Git, Vercel, Postman, Figma" },
];
/* Films. The first one is on the screen when the lights go down; all of them are laid out below it as strips.
   `tall` is for films shot upright.
   A film needs `src` (a video file) or `href` (a link elsewhere), plus `poster`, `title`, `about` and `length`.
   `strip` is one picture with frames side by side, and `at` the second each frame was taken from. */
const reel = (name, at) => ({ src: `/assets/film/strips/${name}.webp`, at });
export const films = [
  {
    title: "Eleven Seconds", project: "", length: "5½ minutes", kind: "Short film", sound: "Sound",
    about: "Two portraits, one darkroom, and eleven seconds of light.",
    src: "/assets/film/eleven-seconds-film.mp4", poster: "/assets/film/eleven-seconds-film.webp",
    strip: reel("eleven-seconds-film", [16, 27, 60, 82, 115, 137, 159, 181, 192, 225, 280, 302]),
  },
  {
    title: "The future isn’t one", project: "ORACLE", length: "92 seconds", kind: "Launch film", sound: "Sound and subtitles",
    about: "Made for ORACLE’s hackathon submission. The whole thing is code: a web page whose picture depends only on which second you ask for.",
    src: "/assets/film/oracle.mp4", captions: "/assets/film/oracle.vtt", poster: "/assets/film/oracle.webp",
    strip: reel("oracle", [5, 7.4, 13, 35, 43, 53, 67, 73, 81]),
  },
  {
    title: "One Piece of Chalk", project: "", length: "101 seconds", kind: "Short film", sound: "Sound, words on screen", tall: true,
    about: "You are given one piece of chalk, and no one tells you how long it is.",
    src: "/assets/film/one-piece-of-chalk.mp4", poster: "/assets/film/one-piece-of-chalk.webp",
    strip: reel("one-piece-of-chalk", [4, 12, 20, 28, 36, 44, 52, 60, 68, 76, 84, 90, 95, 98]),
  },
  {
    title: "It happens in 31 days", project: "TimeShift", length: "65 seconds", kind: "Launch film", sound: "Sound, words on screen",
    about: "A small red bug hides in your code and waits a month to ruin somebody’s night. This is how you catch it today.",
    src: "/assets/film/timeshift-story.mp4", poster: "/assets/film/timeshift-story.webp",
    strip: reel("timeshift-story", [3, 9, 15, 22, 28, 37, 41, 48, 54, 61]),
  },
  {
    title: "The Beginning", project: "", length: "36 seconds", kind: "Short film", sound: "Sound, words on screen", tall: true,
    about: "Attempt one, and all the ordinary days after it.",
    src: "/assets/film/the-beginning.mp4", poster: "/assets/film/the-beginning.webp",
    strip: reel("the-beginning", [2, 4, 7, 11, 12, 14, 17, 19, 22, 24, 27, 29, 32]),
  },
  {
    title: "Introducing TimeShift", project: "TimeShift", length: "42 seconds", kind: "Product film", sound: "Sound, words on screen",
    about: "The same product, shown quickly: set the date, break a payment on purpose, and run a whole year of it.",
    src: "/assets/film/timeshift-intro.mp4", poster: "/assets/film/timeshift-intro.webp",
    strip: reel("timeshift-intro", [2, 6, 10, 16, 18, 22, 24, 30, 34, 39.5]),
  },
  {
    title: "Eleven Seconds, the teaser", project: "", length: "43 seconds", kind: "Teaser", sound: "Sound",
    about: "Two portraits, and a hand that wipes away the difference between them.",
    src: "/assets/film/eleven-seconds.mp4", poster: "/assets/film/eleven-seconds.webp",
    strip: reel("eleven-seconds", [5, 8, 11, 14, 17, 20, 23, 26, 29, 32]),
  },
];
export const channels = [
  { name: "TikTok", handle: "@thomasabas", href: "https://www.tiktok.com/@thomasabas" },
  { name: "Instagram", handle: "@thomastheguy0", href: "https://www.instagram.com/thomastheguy0/" },
];

/* Hackathons. Each one is a pass on the rail. `tag` is what the pass says at the bottom.
   `prizes`, `crowd` and `short` each get a drawing of their own; the rest show the project's picture. */
export const hackathons = [
  { id: "unibridge", name: "Unibridge", tag: "3rd place, best UI", event: "My university’s hackathon", year: "2026", prizes: [["3rd", "place"], ["Best", "UI and interface"]], about: "A virtual campus that summarises lectures and translates them to Yoruba or Pidgin." },
  { id: "campusconnect", name: "Campus Connect", tag: "Honourable mention", event: "Techwiz, organised by Aptech", year: "2025", crowd: 6000, result: "Honourable mention", about: "One of the honourable mentions from Nigeria, in a competition with more than 6,000 participants." },
  { id: "medblock", name: "Medblock", tag: "2.25 points short", event: "A Cardano blockchain hackathon", short: "2.25", about: "The summit took one team from every African country. We were 2.25 points away." },
  { id: "pennypal", name: "PennyPal", tag: "Techwiz", event: "Techwiz, organised by Aptech", year: "2026", about: "A money app that helps students make every naira count." },
  { id: "oracle", name: "ORACLE", tag: "With a launch film", year: "2026", about: "A room full of AI agents who disagree on purpose, with a launch film to explain them." },
];

export const socials = [
  { name: "GitHub", href: "https://github.com/AbasThomas" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/thomas-abasienyene-791092428/" },
  { name: "X", href: "https://x.com/Thomas_TheGuy" },
  { name: "Substack", href: "https://substack.com/@thomastheguy" },
  { name: "Instagram", href: "https://www.instagram.com/thomastheguy0/" },
  { name: "TikTok", href: "https://www.tiktok.com/@thomasabas" },
];
