/**
 * Every word and link on the site lives here.
 * Edit this file, then run `npm run build` to regenerate the HTML pages.
 */

export const profile = {
  name: 'Ian Kamau',
  role: 'Designer, Developer & Data Scientist',
  location: 'Nairobi, Kenya',
  timezone: 'Africa/Nairobi',
  email: 'kamauian118@gmail.com',
  phone: '0728 239 698',
  tel: 'tel:+254728239698',
  whatsapp: 'https://wa.me/254728239698',
  github: 'https://github.com/IAN-QHAMAU',
  linkedin: 'https://www.linkedin.com/in/ian-kamau-ai',
  siteUrl: 'https://ianqhamau.vercel.app',
  education: 'BSc Data Science, University of Nairobi',
};

/* ------------------------------------------------------------------ */
/* WORK: full case studies                                            */
/* ------------------------------------------------------------------ */

export const projects = [
  {
    id: 'roy-ndungu-foundation',
    category: 'client',
    featured: true,
    title: "Roy Ndung'u Foundation",
    year: '2025',
    type: 'Client website',
    role: 'Developer',
    tagline: 'A trustworthy home online for a nonprofit, with a working donation flow.',
    summary:
      'The foundation had no website. I built one that explains the work clearly, earns a donor’s trust and lets people give by card or mobile money.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Paystack'],
    cover: 'work/roy.webp',
    tint: '#EEE6D8',
    live: 'https://www.royndungufoundation.org/',
    code: null,
    outcomes: [
      ['Live', 'in production for the foundation'],
      ['M-Pesa', 'and card donations through Paystack'],
      ['Static', 'site, so hosting costs stay near zero'],
    ],
    problem:
      'The foundation had no online presence. Donors and community members had no simple way to learn about the work or to contribute to it.',
    approach:
      'A clear order of information: what the foundation does, who it helps, and how a visitor can get involved or donate. The design had to feel calm and trustworthy, because people are being asked for money.',
    build:
      'Plain HTML, CSS and JavaScript. Donations go through Paystack’s JavaScript API, and every payment is checked on the server before it counts.',
    decisions: [
      'Chose Paystack over Stripe for local bank support and M-Pesa, which Kenyan donors actually use.',
      'Kept the site static so the organisation pays almost nothing to host it.',
      'Built mobile-first: most web traffic in Kenya is on phones.',
    ],
    figures: [],
  },
  {
    id: 'bibos-crafts',
    category: 'client',
    featured: true,
    title: 'Bibo’s Crafts',
    year: '2026',
    type: 'Client store',
    role: 'Developer',
    tagline: 'An online shop for handmade crochet, with a builder that lets you pick the yarn for every part.',
    summary:
      'A crochet maker was selling over DMs. Now customers browse ready pieces, design their own in the Yarn Bar, check out without an account and pay with M-Pesa.',
    stack: ['JavaScript', 'Supabase', 'M-Pesa', 'Vercel'],
    cover: 'work/bibo.webp',
    tint: '#F3EAF4',
    live: 'https://www.biboscrafts.shop/',
    code: null,
    outcomes: [
      ['21', 'yarn colours in the Yarn Bar builder'],
      ['No account', 'needed to check out'],
      ['4', 'ways to receive an order, from pickup to courier'],
    ],
    problem:
      'Every order started with a DM: which colours, which size, how much, how to pay. Custom pieces took the most back-and-forth, because a customer could not see the colours together until the piece was made.',
    approach:
      'Split the shop into two paths. Ready pieces go straight to the bag. Custom pieces go through the Yarn Bar, which asks the same questions Bibo used to ask in DMs, in order: the piece, the yarn for each part, then the finishing touches.',
    build:
      'Products and their photos come from Supabase, so new stock goes up without touching code. The Yarn Bar redraws the preview as each colour is chosen. Checkout takes pickup or delivery details, and the customer pays through Pochi la Biashara and submits the M-Pesa code on the site.',
    decisions: [
      'No accounts. A first-time buyer gets from bag to payment in about a minute.',
      'Custom work is quoted on WhatsApp rather than priced on the site, because the cost depends on the size and the yarn.',
      'Each M-Pesa code is checked before an order is confirmed.',
      'A Fit Check page carries the size chart and how to measure, which answers the most common question before it is asked.',
    ],
    figures: [
      ['work/bibo-yarnbar.webp', 'The Yarn Bar: pick a piece, choose the yarn for each part and watch the preview change.'],
      ['work/bibo-shop.webp', 'Fresh off the hook: each product shows its designs and adds to the bag in one tap.'],
    ],
  },
  {
    id: 'finwise',
    category: 'product',
    featured: true,
    title: 'FINWISE',
    year: '2026',
    type: 'Product',
    role: 'Design, build',
    tagline: 'Personal finance for Kenya: see where your money goes, learn how it works and test a decision before you make it.',
    summary:
      'One app in four connected parts: My Money for transactions, budgets and goals, a Financial Academy with Kenyan examples, Intelligence that explains patterns in your own data, and a Playground of simulators.',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Supabase', 'Tailwind CSS', 'PWA'],
    cover: 'work/finwise.webp',
    tint: '#E3ECEC',
    live: 'https://finwise-application.vercel.app/',
    code: null,
    outcomes: [
      ['12', 'courses and 39 lessons with Kenyan examples'],
      ['7', 'simulators, prefilled with your own figures'],
      ['No bank login', 'M-Pesa SMS, CSV and statement imports instead'],
    ],
    problem:
      'Most money apps are built for other markets. They expect a bank connection, ignore M-Pesa, SACCOs and T-bills, and show charts without saying what to do next. Many people were also never taught personal finance in the first place.',
    approach:
      'Four parts that feed each other. My Money holds the records. Intelligence reads them and explains what it sees, with the evidence. Each insight links to a lesson in the Academy and to a simulator in the Playground, prefilled with the user\u2019s own numbers. A mascot, Bundi, marks milestones and flags what needs attention without judging.',
    build:
      'Next.js App Router with React 19 and strict TypeScript. Supabase handles login and the PostgreSQL database, with row-level security on every personal table, checked in CI. M-Pesa messages and statement PDFs are read on the phone, so only the rows the user approves reach the server. It installs as an app, and lessons work offline.',
    decisions: [
      'No bank logins. Money comes in from M-Pesa SMS, CSV files and statement PDFs, read in the browser. Other people\u2019s phone numbers are removed before anything is saved.',
      'Insights are rules, not guesses: nine fixed checks, each showing the evidence behind it.',
      'Smart categories learn from the user\u2019s own choices with a small model that runs in the browser, so no transaction data goes to an outside AI service.',
      'Quiz answers are graded inside the database, so the answer key never reaches the phone.',
      'Accessibility is tested automatically (WCAG 2.1 A and AA) on every main page, in light and dark mode, on desktop and on mobile.',
    ],
    figures: [],
  },
  {
    id: 'codetrail',
    category: 'product',
    featured: true,
    title: 'CodeTrail',
    year: '2026',
    type: 'Product',
    role: 'Design, build',
    tagline: 'A six-month trail from a first HTML tag to a deployed full-stack app, with practice in explaining your work along the way.',
    summary:
      'A mobile-first learning app in three connected parts: the Code Trail for lessons, exercises and real projects, a Communication Lab for writing, speaking and interviews, and Tech Pulse, a curated and sourced guide to what is happening in technology.',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Supabase', 'Tailwind CSS', 'CodeMirror', 'PWA'],
    cover: 'work/codetrail.webp',
    tint: '#E4EFE8',
    live: 'https://codetrail-application.vercel.app/',
    code: 'https://github.com/IAN-QHAMAU/CodeTrail',
    outcomes: [
      ['6', 'stages, from a first HTML tag to a deployed full-stack app'],
      ['16', 'projects, each with milestones, hints and a checklist'],
      ['17', 'Communication Lab activities across 6 tracks'],
    ],
    problem:
      'Most beginner courses teach syntax and stop there. People finish tutorials but cannot plan an app of their own, cannot explain what they built, and have no picture of the industry they want to join. Video courses also make it easy to watch without ever practising.',
    approach:
      'Three abilities in one product. The Code Trail is the spine: a small lesson, practice straight away in a real code editor, then a project at the end of each stage. Communication Lab and Tech Pulse have their own pages but share one account and one progress system, and they appear inside the trail only when the moment fits, such as explaining a project right after building it. Five companions (Sprout, Pixel, Byte, Echo and Flux) each have one job and show up only where they help.',
    build:
      'Next.js App Router with React 19 and TypeScript. Supabase handles sign-in and the PostgreSQL database, with row-level security on all 31 tables. The whole curriculum lives in the database and is managed from an admin area, so lessons change without a redeploy. The playground uses CodeMirror. It installs as an app, and lessons the learner has opened work offline.',
    decisions: [
      'Exercise answers sit in a table only admins can read, and a database function checks each attempt, so the answer key never reaches the browser.',
      'XP is awarded only by database functions, so learners cannot edit their own progress.',
      'No guilt streaks. Learners choose 3, 4 or 5 active days a week, and missing a day never resets their progress. A day counts only when real learning happens, not when the app is opened.',
      'Communication feedback is honest about what it is: transparent checks plus a self-review. It does not claim to judge voice or accent, and there is no fake AI feedback.',
      'Tech Pulse publishes sourced explanations only: no made-up news and no endless feed.',
    ],
    figures: [
      ['work/codetrail-trail.webp', 'The six-month trail: one stage a month, each ending in projects the learner builds.'],
      ['work/codetrail-companions.webp', 'Five companions, each with one job. They appear where they help and stay out of the way otherwise.'],
    ],
  },
  {
    id: 'shee-digital',
    category: 'client',
    featured: true,
    title: 'Shee Digital',
    year: '2025',
    type: 'Client system',
    role: 'Developer',
    tagline: 'Bookings, payment and confirmation emails without anyone in the loop.',
    summary:
      'A service business was taking bookings by message and memory. Now a client picks a service, pays and gets a confirmation email automatically.',
    stack: ['JavaScript', 'Paystack', 'Webhooks', 'Email automation'],
    cover: 'work/shee.webp',
    tint: '#EFE3E3',
    live: 'https://sheedigital.com/',
    code: null,
    outcomes: [
      ['0', 'manual steps between booking and confirmation'],
      ['Verified', 'payments via server-side webhook'],
      ['Editable', 'by staff without touching code'],
    ],
    problem:
      'Bookings arrived by message and were tracked from memory. The goal: take a booking, take the payment and send a confirmation, every time, without someone doing it by hand.',
    approach:
      'I mapped the whole path from choosing a service to receiving a confirmation before writing any code, including what should happen when something fails.',
    build:
      'A booking form collects the details. Paystack’s popup takes the payment. A webhook confirms the payment on the server and triggers the confirmation email.',
    decisions: [
      'Wrote down a manual fallback for the rare cases where automation fails, so no booking is lost.',
      'Built the form so non-technical staff can edit services and prices themselves.',
    ],
    figures: [],
  },
  {
    id: 'the-14',
    category: 'product',
    featured: true,
    title: 'THE 14',
    year: '2026',
    type: 'Real-time app',
    role: 'Design, build',
    tagline: 'A live quiz game for up to 14 phones, run by one Game Master.',
    summary:
      'Players join on their phones with a 5-letter code, no accounts. One Game Master runs the room: category, questions, reveals and a live podium at the end.',
    stack: ['Next.js', 'TypeScript', 'Supabase Realtime', 'Tailwind CSS', 'PWA'],
    cover: 'work/the14.webp',
    tint: '#ECEAE6',
    live: 'https://the-14.vercel.app/',
    code: null,
    outcomes: [
      ['14', 'players plus a Game Master'],
      ['137', 'questions across 11 categories'],
      ['Server', 'decides scores and game state'],
    ],
    problem:
      'Quiz nights usually mean one shared screen and someone keeping score by hand. THE 14 puts the game on every player’s phone and lets one person run the room.',
    approach:
      'Players join with the code and their first name, then style an avatar (seven looks, eight background colours). The Game Master picks a category and the number of questions, then moves everyone through each question, the reveal and the rankings.',
    build:
      'Next.js with Supabase for the database and live updates. Every stage of the game is decided on the server, so a player who drops out rejoins at the right point.',
    decisions: [
      'The correct answer never reaches players’ phones until the Game Master reveals it, so nobody can cheat by inspecting the page.',
      'Scores are calculated on the server. The first three correct answers earn a speed bonus.',
      'Double answers are blocked in the database itself.',
      'Installs on a phone as an app and opens fullscreen.',
    ],
    figures: [
      ['work/the14-master.webp', 'The Game Master screen: create a game and get a 5-letter code to share with up to 14 players.'],
    ],
  },
  {
    id: 'unitvault',
    category: 'product',
    featured: true,
    title: 'UnitVault',
    year: '2026',
    type: 'Product',
    role: 'Design, build',
    tagline: 'Past papers and notes for university students, organised by unit code.',
    summary:
      'Notes and past papers indexed by programme, year and unit code. Find your unit, preview the PDF in the browser and download it. Save what you need to your own vault.',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Row-level security'],
    cover: 'work/unitvault.webp',
    tint: '#E3E8EF',
    live: 'https://unit-vault.vercel.app/',
    code: 'https://github.com/IAN-QHAMAU/Unitvault',
    outcomes: [
      ['3 levels', 'programme → year → unit code'],
      ['In-browser', 'PDF preview, no downloads needed to check'],
      ['RLS', 'access rules enforced in the database'],
    ],
    problem:
      'Course materials live in group chats. By exam week the PDF from Week 3 is gone ("File no longer exists"), and students end up asking five people for the same notes.',
    approach:
      'I modelled it on how students actually look for things: by programme, then year, then unit code. Anyone can browse. A free account lets you save resources to a personal vault.',
    build:
      'Next.js App Router and TypeScript on the front. Supabase provides login, the PostgreSQL database and file storage. An admin area lets materials be added without touching code.',
    decisions: [
      'Chose Supabase over Firebase because programmes, units and resources are relational data.',
      'Put access rules in the database with row-level security, not only in the app, so a bug in the UI cannot leak someone’s vault.',
    ],
    figures: [],
  },
  {
    id: 'fliq',
    category: 'product',
    featured: false,
    title: 'fliq',
    year: '2026',
    type: 'Installable web app',
    role: 'Design, build',
    tagline: 'A pocket movie house: discover films, watch your own files offline, find where to stream.',
    summary:
      'An installable web app for finding films and series, playing your own video files at full quality with no connection, and seeing where new releases can be streamed legally in Kenya.',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'TMDB API', 'PWA'],
    cover: null,
    tint: '#E7E4EE',
    live: null,
    code: 'https://github.com/IAN-QHAMAU/fliq',
    outcomes: [
      ['Offline', 'playback of your own files'],
      ['KE', 'default region for streaming availability'],
      ['PWA', 'installs and opens video files from the phone'],
    ],
    problem:
      'Finding something to watch means jumping between apps, and data is expensive. People also keep films on their phones that most players handle badly.',
    approach:
      'One place for three jobs: discover (trending, top rated, by mood), watch your own library offline, and see legal streaming, rent and buy options for your country.',
    build:
      'Next.js and React with TypeScript. Film data comes from TMDB, streaming availability from JustWatch through TMDB, and public-domain classics from the Internet Archive. Your own files are stored on the device and never uploaded.',
    decisions: [
      'Library and Classics work without any API key, so the core of the app still works if a service goes down.',
      'Built a proper player: resume, subtitles, speed, picture-in-picture, double-tap to seek and lock-screen controls.',
      'Registered as an app on Android so you can "Open with fliq" and share videos straight into it.',
    ],
    figures: [],
  },
  {
    id: 'mifugo-ai',
    category: 'ai',
    featured: false,
    hackathon: true,
    title: 'Mifugo AI',
    year: '2026',
    type: 'Hackathon build',
    role: 'Design, build, evaluation',
    tagline: 'A hackathon build: livestock health triage in Swahili and Sheng that works with no internet.',
    summary:
      'A farmer describes a sick animal in Swahili or Sheng, or photographs the symptom, and gets a condition, an isolation instruction and a clear point at which to call a vet. Offline.',
    stack: ['Python', 'Gemma 4', 'Computer vision', 'Streamlit', 'Ollama'],
    cover: 'work/mifugo.webp',
    tint: '#E6EBE2',
    live: 'https://mifugo-ai.streamlit.app/',
    code: 'https://github.com/IAN-QHAMAU/mifugo-ai',
    outcomes: [
      ['9', 'conditions across cattle, goats, sheep and poultry'],
      ['0', 'internet needed after setup'],
      ['100%', 'target recall on zoonotic danger cases'],
    ],
    problem:
      'Livestock illness on smallholder farms often goes unnoticed until it is severe, and vets are far apart. Farmers describe what they see in everyday Swahili or Sheng, which most software cannot read. And for some diseases, like anthrax, a wrong "monitor at home" puts people in danger too.',
    approach:
      'I started from what a farmer actually has: a phone, their own words and a photo. The app reads a description written in mixed Swahili and Sheng, asks one follow-up question if something important is missing, and can draw a box around the photographed area (the lower eyelid, for example) to look closely at it.',
    build:
      'The rule I built around: the language model understands, Python decides. Gemma turns messy text and photos into structured facts. A Python rules engine owns every threshold, verdict and safety instruction, including FAMACHA anaemia scoring. The anthrax warning has two independent triggers, so it still fires even if the model fails completely.',
    decisions: [
      'Chose Gemma for its small size: it runs on a laptop or low-end machine with no connection.',
      'The model is never allowed to write a safety instruction. Every warning is fixed text in the code, so it can be checked.',
      'No drug names or doses anywhere. Medicine misuse in livestock is a real problem, so the app only gives actions: isolate, do not move, report, get help.',
      'Measured it on escalation and zoonotic recall, not just accuracy. Naming the wrong disease but escalating is a safe failure. Naming the right one and saying "wait" is not.',
    ],
    figures: [
      ['work/mifugo-2.webp', 'The diagnosis card: condition, Swahili name, confidence and isolation status.'],
      ['work/mifugo-3.webp', 'After the diagnosis, a numbered action plan and who to contact.'],
    ],
  },
];

/* ------------------------------------------------------------------ */
/* LAB: smaller builds and experiments                                */
/* ------------------------------------------------------------------ */

export const lab = [
  {
    id: 'quantum-rps',
    title: 'Quantum Rock, Paper, Scissors',
    kind: 'Quantum computing',
    year: '2026',
    summary:
      'Qiskit Fall Fest Nairobi 2026, Challenge 07. The computer’s move comes from measuring qubits. The hard part: two qubits give four outcomes, but the game has three. I designed a circuit that makes all three equally likely, then ran it on IBM’s real 156-qubit ibm_fez.',
    facts: ['Rock 34.3% · Paper 32.9% · Scissors 32.2% on real hardware', 'Ry + controlled-H circuit: fair by design, no wasted runs', '10,000 shots per approach, four approaches compared'],
    tags: ['Qiskit', 'Python', 'IBM Quantum'],
    image: 'lab/quantum-rps.webp',
    live: 'https://ian-qhamau.github.io/qff26-quantum-rock-paper-scissors/',
    code: 'https://github.com/IAN-QHAMAU/qff26-quantum-rock-paper-scissors',
  },
  {
    id: 'gridlock',
    title: 'Gridlock',
    kind: 'Multiplayer game',
    year: '2026',
    summary:
      'Tic-tac-toe taken seriously. Four computer levels, the hardest of which cannot lose. Or share a five-letter room code and play a friend anywhere. Every game is saved with stats, badges and replays.',
    facts: ['54 automated tests, including proof that Impossible never loses', '3×3, 4×4 and 5×5 boards', 'Online rooms with chat'],
    tags: ['Python', 'Streamlit', 'Supabase'],
    image: 'lab/gridlock.webp',
    live: 'https://gridlock-tic-tac-toe.streamlit.app/',
    code: 'https://github.com/IAN-QHAMAU/gridlock',
  },
  {
    id: 'finance-dashboard',
    title: 'Smart Finance Dashboard',
    kind: 'Finance tool',
    year: '2026',
    summary:
      'Budgets by percentage instead of fixed amounts, so it works at any income. Add transactions or upload a CSV, and get a health score and a weekly summary.',
    facts: ['50/30/20 budget with warnings', 'Financial health score', 'Runs fully in the browser'],
    tags: ['React', 'Vite', 'Charts'],
    image: 'lab/finance-dashboard.webp',
    live: 'https://ian-qhamau.github.io/Personal-Finance-Tracker/',
    code: 'https://github.com/IAN-QHAMAU/Personal-Finance-Tracker',
  },
  {
    id: 'fixture-board',
    title: 'Fixture Board',
    kind: 'Tournament tool',
    year: '2026',
    summary:
      'A football tournament manager. Add teams, generate round-robin fixtures, enter scores and watch the table rank itself by points, goal difference and goals scored.',
    facts: ['Round-robin scheduler with byes', 'Saves progress in the browser', 'Nothing to install'],
    tags: ['JavaScript', 'HTML', 'CSS'],
    image: 'lab/fixture-board.webp',
    live: 'https://ian-qhamau.github.io/Fixture-board/',
    code: 'https://github.com/IAN-QHAMAU/Fixture-board',
  },
  {
    id: 'countdown',
    title: 'Countdown Clock',
    kind: 'Timer',
    year: '2026',
    summary:
      'A countdown timer with a live clock and a ring that fills as time passes. Built from eight small components and two hooks.',
    facts: ['Presets from 5 minutes to 3 hours', 'Pause, resume, reset'],
    tags: ['React', 'SVG'],
    image: 'lab/countdown.webp',
    live: 'https://ian-qhamau.github.io/countdown-clock/',
    code: 'https://github.com/IAN-QHAMAU/countdown-clock',
  },
];

/* ------------------------------------------------------------------ */
/* DATA ANALYSES                                                      */
/* ------------------------------------------------------------------ */

export const analyses = [
  {
    title: 'Personal Finance',
    stat: '167%',
    statLabel: 'expense-to-income ratio',
    question: 'Five years of transactions: is this budget tight, or broken?',
    finding: 'Only 12 of 60 months ended positive. Travel was the biggest leak, and the top three categories took 40% of all spending.',
    stack: ['Python', 'Pandas', 'Seaborn'],
    image: 'data/finance-2.webp',
    live: 'https://ian-qhamau.github.io/personal_finance-EDA/',
    code: 'https://github.com/IAN-QHAMAU/personal_finance-EDA',
  },
  {
    title: 'Transport Delays',
    stat: '5',
    statLabel: 'patterns behind late arrivals',
    question: 'Are late arrivals random, or is there a pattern an operator could fix?',
    finding: 'Delays follow the clock, the weather and event days, and a small set of routes causes a large share of them. Fix those first.',
    stack: ['Python', 'Jupyter', 'Matplotlib'],
    image: 'data/transport-2.webp',
    live: 'https://ian-qhamau.github.io/public-transport-delays_EDA/',
    code: 'https://github.com/IAN-QHAMAU/public-transport-delays_EDA',
  },
  {
    title: 'Student Productivity',
    stat: '5,000',
    statLabel: 'student records, 21 variables',
    question: 'Which everyday habits actually move exam results?',
    finding: 'Focus lifts results. Burnout and heavy social media pull them down. Two levers matter most: raise focus, lower burnout.',
    stack: ['Python', 'Pandas', 'Seaborn'],
    image: 'data/student-2.webp',
    live: 'https://ian-qhamau.github.io/student-productivity-EDA/',
    code: 'https://github.com/IAN-QHAMAU/student-productivity-EDA',
  },
  {
    title: 'Spotify Tracks',
    stat: '114k',
    statLabel: 'tracks across genres',
    question: 'What sound, mood and length line up with a popular track?',
    finding: 'Popularity clusters by a genre’s energy and mood. Pop has the highest median and the widest spread. Mid-length tracks do best.',
    stack: ['Python', 'Pandas', 'Matplotlib'],
    image: 'data/spotify-2.webp',
    live: 'https://ian-qhamau.github.io/Spotify-tracks-EDA/',
    code: 'https://github.com/IAN-QHAMAU/Spotify-tracks-EDA',
  },
];

/* ------------------------------------------------------------------ */
/* SERVICES / PROCESS                                                 */
/* ------------------------------------------------------------------ */

export const services = [
  {
    title: 'UI/UX design',
    text: 'Screens people understand on the first try. I map how your users actually move, then design the flows and interfaces in Figma before anything is built.',
    items: ['User flows and wireframes', 'Interface design in Figma', 'Clickable prototypes to test early', 'Design handed over ready to build'],
    proof: [['FINWISE', 'work/finwise.html'], ['UnitVault', 'work/unitvault.html']],
  },
  {
    title: 'Websites',
    text: 'Sites for schools, organisations and small businesses. Clear structure, quick on phones, with forms and payments where you need them.',
    items: ['Structure and copy that make sense to visitors', 'Online forms and admissions', 'Paystack and M-Pesa payments', 'Domain, hosting and launch'],
    proof: [['Roy Ndung\u2019u Foundation', 'work/roy-ndungu-foundation.html'], ['Shee Digital', 'work/shee-digital.html']],
  },
  {
    title: 'Systems and tools',
    text: 'Booking, records and admin tools that take over work currently done on paper, in spreadsheets or over WhatsApp.',
    items: ['Logins and roles for staff', 'Databases with access rules', 'Automatic emails and confirmations', 'Admin panels your team can use'],
    proof: [['FINWISE', 'work/finwise.html'], ['THE 14', 'work/the-14.html']],
  },
  {
    title: 'Data and AI',
    text: 'Analysis of the data you already have, and AI features with clear rules about what they may and may not decide.',
    items: ['Reports that end in a recommendation', 'Dashboards', 'Language and image models', 'Testing how a model fails'],
    proof: [['Data analyses', 'index.html#more'], ['Mifugo AI (hackathon)', 'work/mifugo-ai.html']],
  },
];

export const process = [
  ['Understand', 'We talk about how things work today and where time or money is lost. I don\u2019t quote until I understand the problem.'],
  ['Plan', 'I send a short written plan with the screens and steps, so you can change it before anything is built.'],
  ['Build', 'I build in short rounds and show you working progress each week, tested on phones.'],
  ['Hand over', 'You get the code, the logins and a short guide for your team. I\u2019m still reachable for fixes afterwards.'],
];

/* ------------------------------------------------------------------ */
/* CREDIBILITY + FAQ                                                  */
/* ------------------------------------------------------------------ */

export const aboutText =
  'Ian is currently a Data Science student at the University of Nairobi. His work spans technology, building for the web from front to back, design, and storytelling, combining these skills to create meaningful solutions with software. He values clear communication and is particularly interested in thoughtful interfaces, the details behind how things work, and the space where data, intelligence, and technology meet. Outside of building, he is on a side quest to unlock perfect pitch, trying to hear a note and immediately know its government-issued name.';

export const credentials = [
  ['University of Nairobi', 'BSc Data Science'],
  ['IBM Quantum hardware', 'Qiskit Fall Fest Nairobi 2026, Challenge 07, run on the 156-qubit ibm_fez'],
  ['Live products', 'FINWISE, CodeTrail, THE 14 and UnitVault, designed and built end to end'],
  ['In production', "Roy Ndung’u Foundation, Shee Digital and Bibo’s Crafts"],
];

export const faq = [
  ['Do you work with small organisations, schools and new businesses?', 'Yes. Small teams often gain the most from a simple, well-built system. We can start with the one thing that matters most and add to it later.'],
  ['Can you take payments by M-Pesa?', 'Yes. I integrate Paystack, which supports M-Pesa and cards, and every payment is verified on the server before it counts.'],
  ['Can you design something another developer will build?', 'Yes. I can do the UI/UX design only: user flows, wireframes and finished screens in Figma, with a clickable prototype and notes your developer can build from. Or I can design and build it myself.'],
  ['How do we start?', 'A short call or a message. I ask how you work today and what is slowing you down, then send a simple written plan of what I would build. No commitment until you are happy with the plan.'],
  ['Who owns the website or system?', 'You do. You get the code, the accounts and a short guide your team can follow.'],
  ['What happens if something breaks after launch?', 'I stay reachable for fixes. Before handover I write down how each part works and what to do if something fails, so you are never stuck.'],
  ['Will it work on phones?', 'Everything I build is designed for phones first, because that is how most people in Kenya use the web, often on limited data.'],
];
