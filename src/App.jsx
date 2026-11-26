import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  ArrowUpRight, ArrowRight, Award, BookOpen, Bot, Briefcase, Check, ChevronRight, Command, Copy, Cpu,
  Database, FileText, FlaskConical, GraduationCap, Layers, Mail, Menu, Network, Plane, Radar, ScanEye,
  Search, Send, ShieldCheck, Smartphone, Sparkles, Terminal, Trophy, Workflow, X, Bug, Brain, Clock,
  Gauge, TriangleAlert, Hammer, Rocket, GitBranch,
} from 'lucide-react';
import { PHOTO, DRDO, INTERNSELITE, NPTEL, GDG, NXT, NXTP } from './assets.js';

/* ───────────────────────────── DATA (all from Keshav's files) ───────────────────────────── */

const LINKS = {
  github: 'https://github.com/Keshavgoel-29',
  linkedin: 'https://www.linkedin.com/in/keshavgoel29',
  email: 'goelkeshav29@gmail.com',
  resume: '', // put a hosted PDF URL here; empty opens the in-page résumé
};

const NAV = [
  ['work', 'Experience'],
  ['research', 'Research'],
  ['projects', 'Projects'],
  ['ai', 'AI toolkit'],
  ['journey', 'Journey'],
  ['credentials', 'Certificates'],
  ['contact', 'Contact'],
];

const STATS = [
  { value: 0.815, dec: 3, label: 'F1 score on my DRDO detection pipeline (started at 0.594)' },
  { value: 290, suffix: '', label: 'test cases run on a live booking platform' },
  { value: 400, suffix: '+', label: 'LeetCode problems solved' },
  { value: 8.4, dec: 2, label: 'CGPA in B.Tech CSE' },
];

// [[text]] = highlighted key skill
const EXPERIENCE = [
  {
    org: 'IRDE, DRDO',
    place: 'Dehradun',
    role: 'Research Intern',
    when: 'Jun 2026 – Aug 2026',
    tag: 'Rated Outstanding',
    icon: Radar,
    summary:
      'I worked on detecting tanks that are hidden by their own dust and smoke, under Dr. Vaibhav Gupta (Technical Officer ‘C’).',
    points: [
      'Built the detection pipeline: [[YOLOv8s]] for detection, [[Segment Anything (SAM)]] for the outline, plus [[MOG2]], [[CLAHE]] and [[MiDaS]] depth.',
      'Annotated a 300-frame test set from five videos in [[CVAT]] and kept it out of all tuning. Fine-tuned YOLOv8s on 119 images with a [[frozen backbone]].',
      'Compared seven versions of the pipeline using [[bootstrap confidence intervals]] and [[McNemar’s test]]. F1 went from 0.594 to 0.815 without changing the model.',
      'Co-wrote a paper on it, now submitted to an [[Elsevier journal (IF 9.4)]].',
    ],
    metrics: [['0.594 → 0.815', 'F1 score'], ['7', 'versions compared'], ['300', 'test frames']],
    stack: ['Python', 'PyTorch', 'YOLOv8', 'SAM', 'OpenCV', 'CVAT'],
  },
  {
    org: 'IRDE, DRDO',
    place: 'Part-time, for my mentor',
    role: 'Developer, Internship Management Portal',
    when: '2026',
    icon: Layers,
    summary: 'Alongside the research, I built a web portal to manage internships at IRDE.',
    points: ['[[React + Vite]] front end, [[Express]] API and [[MongoDB]] database.'],
    stack: ['React', 'Vite', 'Express', 'MongoDB'],
  },
  {
    org: 'TeamSeafarers',
    place: 'Freelance',
    role: 'QA Tester (end to end)',
    when: 'Oct 2026',
    icon: Bug,
    summary:
      'Tested the staging site of a course-booking platform for seafarers, covering both the institute side and the student side.',
    points: [
      'Ran about 290 checks across 16 modules, using [[Claude for browser automation]]. I handled the logins, OTPs and [[Razorpay test payments]] myself.',
      'Wrote [[positive, negative and boundary test cases]] and checked every booking on both portals.',
      'Found 19 bugs (6 high, 10 medium, 3 low), like dates saved in UTC but shown in IST, sessions that expired silently, and a discount that didn’t match what was charged.',
      'Delivered a 34-page [[test report]] with a bug register and steps to reproduce each one.',
    ],
    metrics: [['290', 'checks'], ['19', 'bugs found'], ['6', 'high severity']],
    stack: ['Claude', 'Browser automation', 'Razorpay', 'Test design'],
  },
  {
    org: 'InternsElite',
    place: 'Remote',
    role: 'Cyber Security Intern',
    when: 'May 2024 – Jul 2024',
    icon: ShieldCheck,
    summary: 'My first internship, in [[cyber security]], from 5 May to 20 July 2024.',
    points: [],
    stack: ['Cyber security'],
  },
];

const ABLATION = [
  { id: 'V0', f1: 0.594, cfg: 'Original model, enhanced input', note: 'Where I started.' },
  { id: 'V1', f1: 0.704, cfg: 'Same model, raw frames', note: 'The model was trained on raw frames, so feeding it raw frames fixed a lot: +0.110.' },
  { id: 'V2', f1: 0.569, cfg: 'Fine-tuned on mixed labels', note: 'This one got worse. Two different labelling styles were mixed together. I kept it in to show it.' },
  { id: 'V3', f1: 0.697, cfg: 'Labels fixed', note: 'Made all boxes follow one labelling style.' },
  { id: 'V4', f1: 0.709, cfg: 'Cartoon frames removed', note: 'Took out 11 frames that were drawings, not real video.' },
  { id: 'V5', f1: 0.815, cfg: 'Labels fixed + raw frames', note: 'All the data fixes together. Same model throughout.' },
  { id: 'V6', f1: 0.815, cfg: 'V5 + portrait-video fix', note: 'Correct fix, but no change in score on this test set.' },
];

const PIPELINE = [
  ['CLAHE', 'Enhance', 'Boosts contrast so faint edges in dust become visible.'],
  ['YOLOv8s', 'Detect', 'Finds the vehicle and draws a box around it.'],
  ['Geometric checks', 'Validate', 'Throws away boxes with an unrealistic size or shape.'],
  ['SAM ViT-B', 'Segment', 'Traces the exact outline of the vehicle inside the box.'],
  ['Area checks', 'Filter', 'Rejects outlines that spill into the dust cloud.'],
  ['last_good_bbox', 'Smooth', 'Keeps the last good result if one frame fails.'],
  ['Outline overlay', 'Draw', 'Draws the outline without covering the vehicle.'],
];

const FINDINGS = [
  {
    title: 'Two labelling styles mixed together',
    body: 'Auto-generated boxes covered 61% of the frame on average, hand-drawn ones 12%. The model learned the wrong one.',
  },
  {
    title: 'Different input at test time',
    body: 'Contrast enhancement was on during testing but not training. Result: F1 of exactly 0 on one video, with four different models.',
  },
  {
    title: 'Deleting bad data didn’t undo it',
    body: 'After removing 11 drawing frames and retraining, false alarms on that drawing went up, from 80 to 115 out of 116 frames.',
  },
  {
    title: 'Better on known videos, worse on new ones',
    body: 'On the one video it never trained on, the first model beat the final one (0.442 vs 0.356). I reported it anyway.',
  },
];

const PROJECTS = [
  {
    id: 'tank',
    title: 'Tank Detection in Dust and Smoke',
    kicker: 'Research at DRDO',
    status: 'Paper submitted',
    cat: 'ai',
    icon: ScanEye,
    blurb: 'Detecting armoured vehicles hidden in their own dust using [[YOLOv8s]] and [[SAM]], and testing which fixes actually helped.',
    stack: ['PyTorch', 'YOLOv8', 'SAM', 'OpenCV', 'MOG2', 'CLAHE', 'MiDaS', 'CVAT'],
    metric: ['0.815', 'F1 score'],
    problem:
      'Tanks kick up dust when they move and smoke when they fire, so they are hardest to see exactly when it matters. Real military footage is classified, so I had to build the dataset from public data and archival video that I labelled myself.',
    approach: [
      'A seven-step pipeline: [[CLAHE]] → [[YOLOv8s]] → size checks → [[SAM]] → mask checks → frame smoothing → outline, with [[MOG2]] background subtraction alongside.',
      'Tried four ways to get data. Kept the public [[Roboflow]] dataset and archival video. Dropped [[Blender]] renders and [[Stable Diffusion + ControlNet]] after measuring how different they were from real footage (p < 10⁻¹⁹).',
      'Compared seven versions on 300 held-out frames with [[bootstrap CIs]] and [[McNemar’s test]].',
    ],
    results: [
      'F1 went from 0.594 to 0.815 without changing the model.',
      'Re-ran everything on a pinned environment and got the same numbers to six decimal places.',
      'Paper co-written with Dr. Vaibhav Gupta, submitted to an Elsevier journal (IF 9.4).',
    ],
    honest: 'I tested eight simple image signals to separate tank from dust and seven didn’t work. Small, far-away tanks in dust are still unsolved, and it doesn’t run in real time yet (SAM is the slow part).',
  },
  {
    id: 'rag',
    title: 'AI Teaching Assistant for Lecture Videos',
    kicker: 'Final-year project, team of 3',
    status: 'In progress',
    cat: 'ai',
    icon: BookOpen,
    blurb: 'Ask a question about a set of lecture videos and get an answer from what was actually taught, with a link to the [[exact timestamp]]. Built on [[RAG]].',
    stack: ['Python', 'FFmpeg', 'Whisper', 'WhisperX', 'Embeddings', 'Vector DB', 'Re-ranking', 'LLM'],
    metric: ['mm:ss', 'timestamped answers'],
    problem:
      'You can’t search a video for what was said in it. ChatGPT-style bots answer from general knowledge, not from your course, and sometimes make things up. Students need an answer and the exact spot in the lecture to check it.',
    approach: [
      'Extract audio with [[FFmpeg]], transcribe with [[Whisper]] (and [[WhisperX]] for precise timings), split into overlapping chunks that keep the video ID and timestamps, then store [[embeddings]] in a [[vector database]].',
      'At question time: [[semantic search]], then [[cross-encoder re-ranking]], then an LLM prompt that only answers from the retrieved text and says “I don’t know” when it can’t.',
      'Each answer links to the video and the time it came from.',
    ],
    results: [
      'Phase 1 done (Oct 2026): problem definition, literature review and research gap.',
      'We will measure retrieval accuracy, timestamp precision, faithfulness, correct refusals and response time.',
    ],
    honest: 'Works from the audio only for now. Understanding slides and diagrams is for later.',
  },
  {
    id: 'edgeguard',
    title: 'EdgeGuard: IoT Security Gateway',
    kicker: 'Network security',
    status: 'Built',
    cat: 'systems',
    icon: Network,
    blurb: 'Blocks malicious traffic to IoT devices without reading anyone’s private data. Built with [[Python + Scapy]] and a [[Flutter]] dashboard.',
    stack: ['Python', 'Scapy', 'SQLite', 'Flutter', 'Dart', 'WebSockets'],
    metric: ['0', 'payloads read'],
    problem: 'IoT devices need protection, but inspecting every packet’s contents means reading private data.',
    approach: [
      'A [[multi-threaded packet analyser]] in [[Scapy]] that spots unusual transport-layer behaviour and connection spikes.',
      'Threats logged in [[SQLite]] with indexes tuned so IPs can be blocked fast.',
      'A [[Flutter]] admin dashboard over [[WebSockets]] to watch traffic live and cut off a device instantly.',
    ],
    results: ['Blocks based on behaviour, not content, so private data stays private.'],
  },
  {
    id: 'drowsy',
    title: 'Driver Drowsiness Detection',
    kicker: 'Computer vision + maps',
    status: 'Built',
    cat: 'ai',
    icon: Gauge,
    blurb: 'A camera watches the driver’s eyes with [[OpenCV + Dlib]], sounds an alarm when they get drowsy, and finds the nearest place to stop using [[Dijkstra’s algorithm]].',
    stack: ['Python', 'OpenCV', 'Dlib', 'Flask', 'Folium', 'OSMnx', 'NetworkX'],
    metric: ['EAR', '+ Dijkstra'],
    problem: 'A sleepy driver needs a warning and a safe place to pull over, both at once.',
    approach: [
      'Tracks the [[eye aspect ratio]] and facial landmarks with [[OpenCV]] and [[Dlib]]. The alarm only goes off if drowsiness lasts several frames, to avoid false alarms.',
      'Runs [[Dijkstra’s algorithm]] on [[OpenStreetMap]] data to find the nearest rest stop, shown on a [[Flask]] page with [[Folium]] maps.',
    ],
    results: ['Detects drowsiness and suggests where to stop in one flow.'],
  },
  {
    id: 'jorose',
    title: 'JoroSe: Grocery Delivery App',
    kicker: 'My own project',
    status: 'In progress',
    cat: 'fullstack',
    icon: Smartphone,
    blurb: 'A full grocery app with a customer app in [[React Native]], an admin panel in [[React]] and a [[Node.js]] backend. The demo runs on Android.',
    stack: ['React Native', 'Expo', 'Node.js', 'Express', 'SQLite', 'React', 'Vite'],
    metric: ['47', 'passing tests'],
    problem: 'I wanted to build a complete, store-ready product on my own: the app, the admin side and the backend.',
    approach: [
      'Customer app in [[React Native + Expo]]: login, search, cart, coupons, addresses, checkout, order tracking, wallet and wishlist.',
      'Extras like paste-a-shopping-list, budget mode, recipes, subscriptions, price alerts, delivery slots, Hindi and dark mode.',
      'Admin panel in [[React + Vite]] and an [[Express]] API with [[SQLite]].',
    ],
    results: ['193 products loaded, 100 with real photos from Open Food Facts.', '[[47 automated tests]] for billing and coupon rules.'],
    honest: 'Payments, OTP login and hosting are still demo versions. Next: test on phones, add Razorpay, move to a cloud database, then a closed beta on the Play Store.',
  },
  {
    id: 'seafarers',
    title: 'TeamSeafarers: Website Testing',
    kicker: 'Freelance QA',
    status: 'Delivered',
    cat: 'qa',
    icon: Bug,
    blurb: 'Tested a course-booking site end to end, including real payment flows, using [[Claude for browser automation]]. Found 19 bugs.',
    stack: ['Claude', 'Browser automation', 'Razorpay', 'Test design'],
    metric: ['19', 'bugs found'],
    problem: 'The client needed to know if their booking and payment system was ready to launch.',
    approach: [
      'Tested as a real institute and a real student, following the client’s A-to-Z test sheet.',
      '[[Claude]] handled clicking, typing and checking pages. I did the logins, OTPs and payments myself.',
      'After every booking, I checked that it showed up correctly in four different admin pages.',
    ],
    results: ['About 290 checks, 19 bugs (6 high severity) and 35 other notes.', 'My recommendation: fix the six serious bugs and test again before launch.'],
  },
  {
    id: 'portal',
    title: 'IRDE Internship Portal',
    kicker: 'DRDO, part-time',
    status: 'Built',
    cat: 'fullstack',
    icon: Layers,
    blurb: 'A web portal to manage internships at IRDE, built with [[React]], [[Express]] and [[MongoDB]] for my mentor.',
    stack: ['React', 'Vite', 'Express', 'MongoDB'],
    metric: ['MERN', 'stack'],
    problem: 'The lab needed a better way to manage its interns.',
    approach: ['[[React + Vite]] front end on an [[Express]] API with [[MongoDB]].'],
    results: ['Built alongside my research internship.'],
  },
  {
    id: 'drone',
    title: 'Drone Takeover Simulation',
    kicker: 'Simulation',
    status: 'In progress',
    cat: 'systems',
    icon: Plane,
    blurb: 'Simulating how to jam a drone, take over its controls and land it where we want, using [[QGroundControl]].',
    stack: ['QGroundControl', 'Drone simulation'],
    metric: ['WIP', ''],
    problem: 'A rogue drone needs to be brought down safely, not just spotted.',
    approach: ['Simulating jamming and a controlled forced landing in [[QGroundControl]].'],
    results: ['Still being built.'],
  },
  {
    id: 'habit',
    title: 'HabitNow',
    kicker: 'Mobile app',
    status: 'Built',
    cat: 'fullstack',
    icon: Clock,
    blurb: 'A [[mobile app]] for tracking daily habits.',
    stack: ['Mobile app'],
    metric: ['', ''],
    problem: 'Keep track of daily habits on your phone.',
    approach: ['A habit-tracking mobile app.'],
    results: [],
  },
  {
    id: 'clothing',
    title: 'Women’s Clothing Store',
    kicker: 'Learning project',
    status: 'Built',
    cat: 'fullstack',
    icon: Sparkles,
    blurb: 'A Myntra-style [[e-commerce]] site I built to learn how online stores work.',
    stack: ['Web', 'E-commerce'],
    metric: ['', ''],
    problem: 'Learn how a shopping site fits together: catalogue, product pages and cart.',
    approach: ['A Myntra-style store for women’s clothing.'],
    results: [],
  },
];

const CATS = [
  ['all', 'All'],
  ['ai', 'AI & vision'],
  ['systems', 'Security & systems'],
  ['fullstack', 'Apps & web'],
  ['qa', 'Testing'],
];

const JOURNEY = [
  {
    stage: 'First programs',
    icon: Terminal,
    text: 'Small games and tools I made while learning to code.',
    items: ['tic tac toe', 'snake game', 'pdf to word', 'text to handwritten', 'Jarvis AI', 'code reviewer'],
  },
  {
    stage: 'Flutter apps',
    icon: Smartphone,
    text: 'Learning Dart and Flutter, one small app at a time.',
    items: ['basic dart', 'my_first_app', 'dice', 'xylophone', 'bmi_calculator', 'card_connect', 'twist_counter', 'clima', 'weather_app', 'currency_convertor', 'flutter_chat_app'],
  },
  {
    stage: 'Web & full stack',
    icon: Layers,
    text: 'Moving to the web and real backends. In 2024 I also did a Google Cloud course from IIT Kharagpur, a React session at GDG, and won a 7-day coding contest.',
    items: ['mern-demo-chat', 'service_now', 'Women’s Clothing', 'HabitNow', 'Cyber security internship (2024)'],
  },
  {
    stage: 'Systems & AI',
    icon: Cpu,
    text: 'Projects that see, decide and defend.',
    items: ['Driver Drowsiness Detection', 'EdgeGuard'],
  },
  {
    stage: 'Research & real work',
    icon: Rocket,
    text: '2026: research at DRDO, a paper, freelance work and my own products.',
    items: ['DRDO internship', 'Elsevier paper', 'IRDE portal', 'TeamSeafarers testing', 'JoroSe', 'RAG assistant', 'Drone simulation'],
    now: true,
  },
];

const AI_TOOLS = ['Claude', 'Claude Code', 'CodeRabbit', 'GitHub Copilot', 'ChatGPT', 'GitHub', 'Vercel'];

const AI_SKILLS = [
  {
    icon: Bot,
    title: 'Agentic coding',
    body: 'I give [[Claude Code]] a full task and let it run: plan, write code, run tests, fix and repeat. I review the result instead of typing every line.',
    proof: 'Built JoroSe’s app, admin panel and API this way',
  },
  {
    icon: GitBranch,
    title: 'AI PR review',
    body: 'Code that [[Claude Code]] writes for my projects goes through [[CodeRabbit]] for an AI review. It flags bugs and issues so I can fix them before merging.',
    proof: 'Reviewing my Claude Code projects',
  },
  {
    icon: Rocket,
    title: 'Deployment',
    body: 'Push to GitHub, [[Vercel]] builds and deploys automatically. This site deploys itself on every push to main.',
    proof: 'This portfolio',
  },
  {
    icon: Bug,
    title: 'AI-driven testing',
    body: 'Using [[Claude with browser automation]] to run hundreds of test cases on a real website, while I handle logins and payments.',
    proof: 'TeamSeafarers: 290 checks, 19 bugs',
  },
  {
    icon: BookOpen,
    title: 'RAG & LLM apps',
    body: 'Building apps on top of LLMs: [[retrieval]], [[embeddings]], [[re-ranking]] and prompts that refuse to make things up.',
    proof: 'AI Teaching Assistant',
  },
  {
    icon: Sparkles,
    title: 'Everyday AI pair programming',
    body: 'I use [[ChatGPT]], [[Claude]] and [[GitHub Copilot]] for debugging, docs and repetitive work. It cuts the time on routine tasks by roughly a third.',
    proof: '',
  },
];

const SKILLS = [
  { group: 'Machine learning & vision', icon: Brain, items: [['PyTorch', 'tank'], ['YOLOv8', 'tank'], ['Segment Anything', 'tank'], ['OpenCV', 'tank, drowsy'], ['Dlib', 'drowsy'], ['NumPy', 'tank'], ['RAG', 'rag'], ['Statistical testing', 'tank']] },
  { group: 'Languages', icon: Terminal, items: [['Python', 'tank, edgeguard, drowsy'], ['C', ''], ['C++', ''], ['Dart', 'edgeguard']] },
  { group: 'Apps & web', icon: Smartphone, items: [['Flutter', 'edgeguard'], ['React', 'portal, jorose'], ['React Native', 'jorose'], ['Node / Express', 'portal, jorose'], ['Flask', 'drowsy'], ['WebSockets', 'edgeguard']] },
  { group: 'Databases', icon: Database, items: [['MongoDB', 'portal'], ['SQLite', 'edgeguard, jorose'], ['MySQL', ''], ['Hive', '']] },
  { group: 'Security & networks', icon: ShieldCheck, items: [['Scapy', 'edgeguard'], ['Intrusion prevention', 'edgeguard'], ['Graph routing', 'drowsy']] },
  { group: 'Tools', icon: Hammer, items: [['Git', ''], ['CVAT', 'tank'], ['Blender', 'tank'], ['LaTeX', 'tank'], ['Linux', ''], ['Android Studio', ''], ['Xcode', ''], ['Manual & E2E testing', 'seafarers']] },
];

const CERTS = [
  {
    id: 'drdo', title: 'Student Internship Certificate', issuer: 'IRDE, DRDO, Ministry of Defence', when: 'Jun 2026 – Aug 2026',
    img: DRDO, featured: true, icon: Radar,
    rows: [['Duration', '10 Jun 2026 – 25 Aug 2026'], ['Project', 'Image Reconstruction of Occluded Armoured Vehicles in Dusty Environment Using Segmentation Approach'], ['Performance', 'Outstanding'], ['Signed by', 'Vaibhav Gupta, Technical Officer ‘C’, for Director'], ['Certificate no.', '4136']],
  },
  {
    id: 'ie', title: 'Cyber Security Internship', issuer: 'InternsElite', when: 'May 2024 – Jul 2024', img: INTERNSELITE, icon: ShieldCheck,
    rows: [['Duration', '5 May 2024 – 20 Jul 2024'], ['Issued', '22 Jul 2024'], ['Certificate ID', 'IT/2024/CS-T9/3386']],
  },
  {
    id: 'nptel', title: 'Google Cloud Computing Foundations', issuer: 'NPTEL, IIT Kharagpur', when: 'Aug 2024 – Oct 2024', img: NPTEL, icon: Award,
    rows: [['Course', '8 weeks, funded by the Ministry of Education'], ['Status', 'Certified'], ['Roll no.', 'NPTEL24CS131S550300193']],
  },
  {
    id: 'nxt', title: 'NxtCode 7 Under 7: 7-Day Milestone', issuer: 'NxtWave, CCBP 4.0 Academy', when: 'Sep 2024', img: NXT, icon: Trophy,
    rows: [['Recognition', 'Certificate of Accomplishment for completing all 7 days'], ['Issued', '1 Oct 2024']],
    extra: NXTP,
  },
  {
    id: 'gdg', title: 'Deep Dive into React Fundamentals', issuer: 'Google Developer Groups, Graphic Era', when: 'Nov 2024', img: GDG, icon: Award,
    rows: [['Type', 'In-person session, participation certificate'], ['Issued', '13 Nov 2024']],
  },
];

const ACHIEVEMENTS = [
  ['400+', 'problems solved on LeetCode'],
  ['1st', 'in a 7-day NxtWave coding contest with 300+ participants'],
  ['Winner', 'Daytona tech rapid-fire round at IIT Delhi'],
  ['1st', 'in my college’s cooking competition'],
];

/* ───────────────────────────── HELPERS ───────────────────────────── */

const cx = (...a) => a.filter(Boolean).join(' ');

// Renders [[skill]] markers as highlighted key skills
const Rich = ({ text }) => (
  <>{String(text).split(/(\[\[.*?\]\])/g).map((part, i) =>
    part.startsWith('[[')
      ? <mark key={i} className="rounded-[4px] bg-emerald-400/[0.09] px-[3px] py-px font-medium text-emerald-200 [box-decoration-break:clone]">{part.slice(2, -2)}</mark>
      : part)}</>
);

function useReveal() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, shown];
}

function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }) {
  const [ref, shown] = useReveal();
  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cx('transition-all duration-700 ease-out motion-reduce:transition-none', shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 motion-reduce:opacity-100 motion-reduce:translate-y-0', className)}
    >
      {children}
    </Tag>
  );
}

function CountUp({ value, dec = 0, suffix = '' }) {
  const [ref, shown] = useReveal();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!shown) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setN(value); return; }
    let raf; const t0 = performance.now(); const d = 1200;
    const tick = (t) => { const p = Math.min(1, (t - t0) / d); setN(value * (1 - Math.pow(1 - p, 3))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [shown, value]);
  return <span ref={ref}>{n.toFixed(dec)}{suffix}</span>;
}

const GithubIcon = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.38-5.27 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" /></svg>
);
const LinkedinIcon = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" /></svg>
);

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const Glass = ({ className = '', children, ...p }) => (
  <div {...p} className={cx('rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl', className)}>{children}</div>
);

const Tag = ({ children, tone = 'default' }) => (
  <span className={cx('inline-flex items-center rounded-md px-2 py-0.5 font-mono text-[12px] leading-5',
    tone === 'accent' ? 'bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20' : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/[0.08]')}>{children}</span>
);

const Status = ({ s }) => {
  const live = s === 'In progress';
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-medium',
      live ? 'bg-amber-400/10 text-amber-300' : 'bg-emerald-400/10 text-emerald-300')}>
      <span className={cx('h-1.5 w-1.5 rounded-full', live ? 'bg-amber-300 animate-pulse' : 'bg-emerald-300')} />{s}
    </span>
  );
};

function SectionHead({ id, label, title, sub }) {
  return (
    <Reveal className="mb-10 max-w-3xl md:mb-14">
      <h2 id={id + '-title'} className="text-balance text-3xl font-semibold leading-[1.1] tracking-tight text-white md:text-[44px]">{title}</h2>
      {sub && <p className="mt-4 text-[17px] leading-relaxed text-slate-300">{sub}</p>}
    </Reveal>
  );
}

function Modal({ open, onClose, children, side = false, label }) {
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    const o = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = o; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={label}>
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 h-full w-full animate-fade cursor-default bg-black/70 backdrop-blur-sm" />
      {side ? (
        <div className="absolute inset-y-0 right-0 flex w-full max-w-xl animate-slidein flex-col overflow-y-auto border-l border-white/10 bg-[#0d0f14]/95 shadow-2xl backdrop-blur-2xl">{children}</div>
      ) : (
        <div className="absolute inset-x-3 top-[8vh] mx-auto max-h-[84vh] max-w-2xl animate-rise overflow-y-auto rounded-2xl border border-white/10 bg-[#0d0f14]/95 shadow-2xl backdrop-blur-2xl">{children}</div>
      )}
    </div>
  );
}

const CloseBtn = ({ onClick }) => (
  <button onClick={onClick} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400"><X className="h-5 w-5" /></button>
);

/* ───────────────────────────── NAV + COMMAND PALETTE ───────────────────────────── */

function Nav({ onPalette, onResume }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  useEffect(() => {
    const f = () => {
      setScrolled(window.scrollY > 12);
      let cur = '';
      for (const [id] of NAV) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < 140) cur = id; }
      setActive(cur);
    };
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <header className={cx('fixed inset-x-0 top-0 z-50 transition-all duration-300', scrolled ? 'border-b border-white/[0.06] bg-[#08090c]/75 backdrop-blur-xl' : 'bg-transparent')}>
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="group flex items-center gap-2 font-mono text-sm text-white">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/30 transition group-hover:bg-emerald-400/20">kg</span>
          <span className="hidden sm:inline">keshav<span className="text-emerald-300">.</span>goel</span>
        </button>
        <div className="hidden items-center gap-1 lg:flex">
          {NAV.map(([id, l]) => (
            <button key={id} onClick={() => go(id)} className={cx('relative rounded-lg px-3 py-2 text-sm transition', active === id ? 'text-white' : 'text-slate-400 hover:text-white')}>
              {l}
              <span className={cx('absolute inset-x-3 -bottom-0.5 h-px origin-left bg-emerald-400 transition-transform duration-300', active === id ? 'scale-x-100' : 'scale-x-0')} />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onPalette} className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[13px] text-slate-400 transition hover:border-emerald-400/40 hover:text-white md:flex">
            <Search className="h-3.5 w-3.5" />Jump to<kbd className="ml-2 rounded bg-white/10 px-1.5 font-mono text-[11px]">⌘K</kbd>
          </button>
          <button onClick={onResume} className="hidden rounded-lg bg-white px-3.5 py-1.5 text-[13px] font-medium text-black transition hover:bg-emerald-300 sm:block">Résumé</button>
          <button onClick={() => setOpen((v) => !v)} aria-label="Menu" aria-expanded={open} className="grid h-11 w-11 place-items-center rounded-lg text-slate-300 hover:bg-white/10 lg:hidden"><Menu className="h-5 w-5" /></button>
        </div>
      </nav>
      {open && (
        <div className="animate-fade border-t border-white/10 bg-[#08090c]/95 px-5 pb-5 pt-2 backdrop-blur-xl lg:hidden">
          {NAV.map(([id, l]) => (
            <button key={id} onClick={() => { setOpen(false); go(id); }} className="flex w-full items-center justify-between border-b border-white/[0.06] py-3.5 text-left text-slate-200">{l}<ChevronRight className="h-4 w-4 text-slate-500" /></button>
          ))}
          <div className="mt-4 flex gap-2">
            <button onClick={() => { setOpen(false); onResume(); }} className="flex-1 rounded-lg bg-white py-2.5 text-sm font-medium text-black">Résumé</button>
            <button onClick={() => { setOpen(false); onPalette(); }} className="flex-1 rounded-lg border border-white/15 py-2.5 text-sm text-slate-200">Jump to…</button>
          </div>
        </div>
      )}
    </header>
  );
}

function Palette({ open, onClose, actions }) {
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const inp = useRef(null);
  useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => inp.current?.focus(), 30); } }, [open]);
  const list = actions.filter((a) => (a.label + ' ' + (a.hint || '')).toLowerCase().includes(q.toLowerCase()));
  const run = (a) => { onClose(); setTimeout(a.run, 60); };
  return (
    <Modal open={open} onClose={onClose} label="Command palette">
      <div className="flex items-center gap-3 border-b border-white/10 px-4">
        <Command className="h-4 w-4 text-emerald-300" />
        <input ref={inp} value={q} onChange={(e) => { setQ(e.target.value); setI(0); }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setI((v) => Math.min(v + 1, list.length - 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setI((v) => Math.max(v - 1, 0)); }
            if (e.key === 'Enter' && list[i]) run(list[i]);
          }}
          placeholder="Search sections, projects, links…" className="h-14 w-full bg-transparent text-base text-white placeholder:text-slate-500 focus:outline-none" />
        <kbd className="rounded bg-white/10 px-1.5 font-mono text-[11px] text-slate-400">esc</kbd>
      </div>
      <ul className="max-h-[50vh] overflow-y-auto p-2">
        {list.length === 0 && <li className="px-3 py-6 text-center text-sm text-slate-500">Nothing matches “{q}”.</li>}
        {list.map((a, k) => (
          <li key={a.label}>
            <button onMouseEnter={() => setI(k)} onClick={() => run(a)} className={cx('flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition', k === i ? 'bg-emerald-400/10 text-white' : 'text-slate-300')}>
              <a.icon className={cx('h-4 w-4', k === i ? 'text-emerald-300' : 'text-slate-500')} />
              <span className="flex-1">{a.label}</span>
              {a.hint && <span className="font-mono text-[12px] text-slate-500">{a.hint}</span>}
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

/* ───────────────────────────── HERO + TERMINAL ───────────────────────────── */

function TerminalCard({ onOpenProject, onResume }) {
  const [lines, setLines] = useState([
    { t: 'out', v: 'keshav@portfolio — type `help` and press enter' },
  ]);
  const [val, setVal] = useState('');
  const body = useRef(null);
  const inp = useRef(null);
  useEffect(() => { body.current && (body.current.scrollTop = body.current.scrollHeight); }, [lines]);
  const cmds = {
    help: () => ['whoami · now · paper · projects · stack · ai · resume · contact · clear', 'try: open tank, open rag, open edgeguard, sudo hire keshav'],
    whoami: () => ['Keshav Goel. Final-year B.Tech CSE at Graphic Era Hill University (CGPA 8.40).', 'Research intern at IRDE, DRDO. I build computer vision, AI and full-stack projects.'],
    now: () => ['▸ RAG teaching assistant (major project)', '▸ JoroSe grocery app, running on Android', '▸ Drone takeover simulation'],
    paper: () => ['“Image Reconstruction of Occluded Armoured Vehicles in Dusty Environment', ' Using Segmentation Approach” · K. Goel, V. Gupta', 'Status: submitted to an Elsevier journal (IF 9.4)'],
    projects: () => PROJECTS.map((p) => `${p.id.padEnd(10, ' ')} ${p.title}`),
    stack: () => ['python  pytorch  yolov8  sam  opencv  flutter  react  express  mongodb  scapy'],
    resume: () => { onResume(); return ['opening résumé…']; },
    contact: () => { setTimeout(() => go('contact'), 300); return [`${LINKS.email} · scrolling to contact…`]; },
    ai: () => [AI_TOOLS.join('  ').toLowerCase()],
    ls: () => ['research/  projects/  journey/  credentials/  contact/'],
  };
  const exec = (raw) => {
    const c = raw.trim();
    if (!c) return;
    const lc = c.toLowerCase();
    let out;
    if (lc === 'clear') { setLines([]); return; }
    if (lc.startsWith('open ')) {
      const id = lc.slice(5).trim();
      const p = PROJECTS.find((x) => x.id === id);
      out = p ? (setTimeout(() => onOpenProject(p), 250), [`opening ${p.title}…`]) : [`no project “${id}”. try \`projects\``];
    } else if (lc.startsWith('sudo')) {
      out = ['[sudo] permission granted. good call.', 'routing you to contact…'];
      setTimeout(() => go('contact'), 700);
    } else if (lc.startsWith('cd ')) {
      const id = lc.slice(3).replace(/[/~.]/g, '').trim();
      if (document.getElementById(id)) { setTimeout(() => go(id), 200); out = [`cd ${id}`]; } else out = [`cd: ${id}: no such section`];
    } else out = cmds[lc] ? cmds[lc]() : [`command not found: ${c}. try \`help\``];
    setLines((l) => [...l, { t: 'in', v: c }, ...out.map((v) => ({ t: 'out', v }))]);
  };
  return (
    <Glass className="overflow-hidden !bg-[#0c0e13]/90 shadow-[0_30px_80px_-30px_rgba(16,185,129,0.35)]" onClick={() => inp.current?.focus()}>
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" /><span className="h-2.5 w-2.5 rounded-full bg-white/15" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
        <span className="ml-2 font-mono text-[12px] text-slate-500">zsh — keshav</span>
      </div>
      <div ref={body} className="h-44 overflow-y-auto px-4 py-3 font-mono text-[13px] leading-6">
        {lines.map((l, k) => (
          <div key={k} className={cx('whitespace-pre-wrap break-words', l.t === 'in' ? 'text-white' : 'text-slate-400')}>
            {l.t === 'in' && <span className="text-emerald-300">❯ </span>}{l.v}
          </div>
        ))}
        <form onSubmit={(e) => { e.preventDefault(); exec(val); setVal(''); }} className="flex items-center">
          <span className="text-emerald-300">❯&nbsp;</span>
          <input ref={inp} value={val} onChange={(e) => setVal(e.target.value)} aria-label="Terminal input" spellCheck="false" autoComplete="off"
            className="w-full bg-transparent text-[16px] text-white caret-emerald-300 focus:outline-none md:text-[13px]" placeholder="help" />
        </form>
      </div>
    </Glass>
  );
}

function Hero({ onOpenProject, onResume }) {
  const [pos, setPos] = useState({ x: 70, y: 30 });
  return (
    <section
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
      className="relative overflow-hidden pt-28 md:pt-36"
    >
      <div className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <div className="pointer-events-none absolute inset-0 transition-[background] duration-300" style={{ background: `radial-gradient(600px circle at ${pos.x}% ${pos.y}%, rgba(52,211,153,0.10), transparent 60%)` }} />
      <div className="pointer-events-none absolute -left-32 top-40 h-72 w-72 animate-drift rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 pb-16 md:pb-24 lg:grid-cols-[1.15fr_.85fr] lg:items-center">
        <div>
          <div className="animate-rise mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-1 text-[13px] text-emerald-200">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
            Final-year B.Tech CSE · open to work
          </div>
          <h1 className="animate-rise text-balance text-[44px] font-semibold leading-[1.02] tracking-tight text-white [animation-delay:80ms] sm:text-6xl lg:text-[72px]">
            Keshav Goel
          </h1>
          <p className="animate-rise mt-5 max-w-xl text-balance text-xl leading-snug text-slate-200 [animation-delay:160ms] md:text-2xl">
            I build computer vision, AI and full-stack projects, and I test them properly.
          </p>
          <p className="animate-rise mt-4 max-w-xl text-[16px] leading-relaxed text-slate-300 [animation-delay:240ms]">
            This summer I interned at <span className="text-slate-100">IRDE, DRDO</span>. I improved a tank detection model from 0.594 to 0.815 F1 and co-wrote a paper on it, now submitted to an Elsevier journal. I use AI tools like Claude Code and CodeRabbit to build and ship faster.
          </p>
          <div className="animate-rise mt-8 flex flex-wrap gap-3 [animation-delay:320ms]">
            <button onClick={() => go('projects')} className="group inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-black transition hover:bg-emerald-300 hover:shadow-[0_0_30px_-5px_rgba(52,211,153,0.7)]">
              See the work <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
            <button onClick={onResume} className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-5 text-sm text-white transition hover:border-white/30 hover:bg-white/[0.06]">
              <FileText className="h-4 w-4" />Résumé
            </button>
            <a href={LINKS.github} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 text-sm text-white transition hover:border-white/30 hover:bg-white/[0.06]"><GithubIcon />GitHub</a>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 text-sm text-white transition hover:border-white/30 hover:bg-white/[0.06]"><LinkedinIcon />LinkedIn</a>
          </div>
        </div>

        <div className="animate-rise relative [animation-delay:200ms]">
          <div className="relative mx-auto max-w-sm lg:max-w-none">
            <div className="group relative overflow-hidden rounded-3xl border border-white/10">
              <img src={PHOTO} alt="Keshav Goel" className="aspect-[6/5] w-full object-cover object-[50%_25%] grayscale-[35%] transition duration-700 group-hover:scale-[1.03] group-hover:grayscale-0" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090c] via-[#08090c]/10 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1/4 animate-scan bg-gradient-to-b from-transparent via-emerald-300/10 to-transparent motion-reduce:hidden" />
              {['left-3 top-3 border-l border-t', 'right-3 top-3 border-r border-t', 'left-3 bottom-3 border-l border-b', 'right-3 bottom-3 border-r border-b'].map((c) => (
                <span key={c} className={cx('pointer-events-none absolute h-5 w-5 border-emerald-300/70', c)} />
              ))}
              <div className="absolute right-4 top-4 rounded-lg bg-black/50 px-2.5 py-1 text-[12px] text-slate-200 backdrop-blur">Dehradun, India</div>
                        </div>
            <div className="relative -mt-16 px-3 sm:px-6">
              <TerminalCard onOpenProject={onOpenProject} onResume={onResume} />
            </div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pb-6">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.06] md:grid-cols-4">
          {STATS.map((s, k) => (
            <Reveal key={k} delay={k * 80} className="bg-[#0a0c10] p-5 md:p-6">
              <div className="font-mono text-3xl font-medium tracking-tight text-white md:text-4xl"><CountUp value={s.value} dec={s.dec} suffix={s.suffix} /></div>
              <div className="mt-1.5 text-[13px] leading-snug text-slate-400">{s.label}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────── EXPERIENCE TIMELINE ───────────────────────────── */

function Experience() {
  return (
    <section id="work" className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <SectionHead id="work" label="experience" title="Experience" sub="A defence research lab, a freelance client and my first internship." />
      <ol className="relative ml-3 border-l border-white/10 md:ml-4">
        {EXPERIENCE.map((e, k) => (
          <Reveal as="li" key={k} delay={k * 60} className="relative mb-10 pl-8 last:mb-0 md:pl-12">
            <span className="absolute -left-[17px] top-1 grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-[#0d0f14] text-emerald-300 ring-4 ring-[#08090c]"><e.icon className="h-4 w-4" /></span>
            <Glass className="group p-5 transition duration-300 hover:border-emerald-400/25 hover:bg-white/[0.045] md:p-7">
              <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                <div>
                  <h3 className="text-lg font-semibold text-white md:text-xl">{e.role}</h3>
                  <p className="mt-0.5 text-[15px] text-slate-300">{e.org} <span className="text-slate-500">· {e.place}</span></p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {e.tag && <Tag tone="accent">{e.tag}</Tag>}
                  <span className="whitespace-nowrap font-mono text-[13px] text-slate-400">{e.when}</span>
                </div>
              </div>
              <p className="mt-4 max-w-3xl text-[16px] leading-relaxed text-slate-200"><Rich text={e.summary} /></p>
              {e.points.length > 0 && (
                <ul className="mt-4 space-y-2.5">
                  {e.points.map((p, j) => (
                    <li key={j} className="flex gap-3 text-[15px] leading-relaxed text-slate-300"><ChevronRight className="mt-1 h-4 w-4 flex-none text-emerald-400/70" /><span><Rich text={p} /></span></li>
                  ))}
                </ul>
              )}
              {e.metrics && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {e.metrics.map(([v, l]) => (
                    <div key={l} className="min-w-[96px] rounded-xl bg-white/[0.03] px-3 py-2.5 ring-1 ring-white/[0.06]">
                      <div className="whitespace-nowrap font-mono text-[15px] text-emerald-300 sm:text-base">{v}</div>
                      <div className="text-[12px] text-slate-500">{l}</div>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-5 flex flex-wrap gap-1.5">{e.stack.map((s) => <Tag key={s}>{s}</Tag>)}</div>
            </Glass>
          </Reveal>
        ))}
        <Reveal as="li" className="relative pl-8 md:pl-12">
          <span className="absolute -left-[17px] top-1 grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-[#0d0f14] text-slate-300 ring-4 ring-[#08090c]"><GraduationCap className="h-4 w-4" /></span>
          <div className="flex flex-wrap items-baseline justify-between gap-2 py-1">
            <p className="text-[15px] text-slate-300">B.Tech, Computer Science & Engineering · Graphic Era Hill University, Dehradun</p>
            <span className="font-mono text-[13px] text-slate-400">2023 – present · CGPA 8.40</span>
          </div>
        </Reveal>
      </ol>
    </section>
  );
}

/* ───────────────────────────── RESEARCH DEEP DIVE ───────────────────────────── */

function Research({ onOpen }) {
  const [sel, setSel] = useState(5);
  const [stage, setStage] = useState(3);
  const v = ABLATION[sel];
  const min = 0.5, max = 0.85;
  return (
    <section id="research" className="relative border-y border-white/[0.06] bg-gradient-to-b from-white/[0.015] to-transparent">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <SectionHead id="research" label="research · irde-drdo" title="Same model, better data"
          sub="At DRDO I worked on spotting tanks hidden in dust and smoke. I never changed the model. All of the improvement, from 0.594 to 0.815 F1, came from finding and fixing problems in the data." />

        <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
          <Reveal>
            <Glass className="h-full p-5 md:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-white">Seven versions compared</h3>
                  <p className="text-[13px] text-slate-500">F1 score on 300 test frames. Click a bar.</p>
                </div>
                <Tag tone="accent">bootstrap CI · McNemar</Tag>
              </div>
              <div className="flex h-56 items-end gap-2 sm:gap-3" role="listbox" aria-label="Ablation variants">
                {ABLATION.map((a, k) => {
                  const h = ((a.f1 - min) / (max - min)) * 100;
                  const on = k === sel;
                  return (
                    <button key={a.id} role="option" aria-selected={on} onClick={() => setSel(k)} onMouseEnter={() => setSel(k)}
                      className="group flex h-full flex-1 flex-col items-center justify-end gap-2 focus-visible:outline-none">
                      <span className={cx('font-mono text-[11px] transition sm:text-[12px]', on ? 'text-white' : 'text-slate-500')}>{a.f1.toFixed(3)}</span>
                      <span style={{ height: `${h}%` }}
                        className={cx('w-full origin-bottom rounded-t-md transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-emerald-400',
                          a.id === 'V2' ? (on ? 'bg-rose-400' : 'bg-rose-400/30') : on ? 'bg-emerald-400 shadow-[0_0_24px_-4px_rgba(52,211,153,.8)]' : 'bg-white/15 group-hover:bg-white/25')} />
                      <span className={cx('font-mono text-[12px]', on ? 'text-emerald-300' : 'text-slate-500')}>{a.id}</span>
                    </button>
                  );
                })}
              </div>
              <div key={sel} className="mt-6 animate-fade rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-sm text-white">{v.id} · {v.cfg}</span>
                  <span className={cx('font-mono text-sm', v.f1 >= 0.594 ? 'text-emerald-300' : 'text-rose-300')}>{v.f1 >= 0.594 ? '+' : ''}{(v.f1 - 0.594).toFixed(3)} vs V0</span>
                </div>
                <p className="mt-1.5 text-[14px] text-slate-400">{v.note}</p>
              </div>
            </Glass>
          </Reveal>

          <Reveal delay={100}>
            <Glass className="h-full p-5 md:p-7">
              <h3 className="font-semibold text-white">How the pipeline works</h3>
              <p className="mb-4 text-[13px] text-slate-500">Each step would rather show nothing than guess wrong.</p>
              <ol className="space-y-1">
                {PIPELINE.map(([c, s, d], k) => (
                  <li key={c}>
                    <button onClick={() => setStage(k)} onMouseEnter={() => setStage(k)} className={cx('flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition', stage === k ? 'bg-emerald-400/10' : 'hover:bg-white/[0.04]')}>
                      <span className={cx('grid h-6 w-6 flex-none place-items-center rounded-md font-mono text-[11px]', stage === k ? 'bg-emerald-400 text-black' : 'bg-white/[0.06] text-slate-400')}>{k + 1}</span>
                      <span className="flex-1 text-[14px] text-slate-200">{s}</span>
                      <span className="font-mono text-[12px] text-slate-500">{c}</span>
                    </button>
                    {stage === k && <p className="animate-fade px-11 pb-2 pt-1 text-[13px] leading-snug text-slate-400">{d}</p>}
                  </li>
                ))}
              </ol>
              <p className="mt-3 border-t border-white/[0.06] pt-3 text-[13px] text-slate-500">MOG2 background subtraction runs alongside, so scoring 300 test frames means processing 1,364 frames in order.</p>
            </Glass>
          </Reveal>
        </div>

        <Reveal className="mt-12"><h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white"><TriangleAlert className="h-5 w-5 text-amber-300" />What went wrong, and what I learned</h3></Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FINDINGS.map((f, k) => (
            <Reveal key={k} delay={k * 70}>
              <Glass className="h-full p-5 transition duration-300 hover:-translate-y-1 hover:border-amber-300/25">
                <h4 className="text-[15px] font-semibold leading-snug text-white">{f.title}</h4>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-300">{f.body}</p>
              </Glass>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8">
          <Glass className="flex flex-col items-start justify-between gap-4 p-5 md:flex-row md:items-center md:p-6">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-emerald-400/10 text-emerald-300"><FileText className="h-5 w-5" /></span>
              <div>
                <p className="text-[15px] font-medium text-white">Image Reconstruction of Occluded Armoured Vehicles in Dusty Environment Using Segmentation Approach</p>
                <p className="mt-1 text-[14px] text-slate-400">Keshav Goel, Vaibhav Gupta (IRDE, DRDO). Submitted to an Elsevier journal, impact factor 9.4.</p>
              </div>
            </div>
            <button onClick={onOpen} className="inline-flex h-11 flex-none items-center gap-2 rounded-xl border border-white/15 px-4 text-sm text-white transition hover:border-emerald-400/40 hover:bg-emerald-400/10">Project details <ArrowUpRight className="h-4 w-4" /></button>
          </Glass>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────────── PROJECTS ───────────────────────────── */

function ProjectCard({ p, onOpen, k }) {
  const [m, setM] = useState({ x: 50, y: 50 });
  return (
    <Reveal delay={(k % 3) * 70} className="h-full">
      <button onClick={() => onOpen(p)} onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setM({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
        className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 text-left backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-emerald-400/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400 md:p-6">
        <span className="pointer-events-none absolute inset-0 opacity-0 transition duration-300 group-hover:opacity-100" style={{ background: `radial-gradient(320px circle at ${m.x}% ${m.y}%, rgba(52,211,153,0.09), transparent 60%)` }} />
        <div className="relative flex items-start justify-between gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/[0.05] text-emerald-300 ring-1 ring-white/[0.08] transition duration-500 group-hover:scale-110 group-hover:bg-emerald-400/10"><p.icon className="h-5 w-5" /></span>
          <Status s={p.status} />
        </div>
        <p className="relative mt-5 font-mono text-[12px] text-slate-500">{p.kicker}</p>
        <h3 className="relative mt-1 text-[18px] font-semibold leading-snug text-white">{p.title}</h3>
        <p className="relative mt-2 flex-1 text-[15px] leading-relaxed text-slate-300"><Rich text={p.blurb} /></p>
        {p.metric[0] && (
          <div className="relative mt-4 flex items-baseline gap-2"><span className="font-mono text-xl text-emerald-300">{p.metric[0]}</span><span className="text-[13px] text-slate-500">{p.metric[1]}</span></div>
        )}
        <div className="relative mt-4 flex flex-wrap gap-1.5">{p.stack.slice(0, 4).map((s) => <Tag key={s}>{s}</Tag>)}{p.stack.length > 4 && <Tag>+{p.stack.length - 4}</Tag>}</div>
        <span className="relative mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-300 transition group-hover:text-emerald-300">View details <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
      </button>
    </Reveal>
  );
}

function Projects({ onOpen }) {
  const [cat, setCat] = useState('all');
  const list = PROJECTS.filter((p) => cat === 'all' || p.cat === cat);
  return (
    <section id="projects" className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <SectionHead id="projects" label="projects" title="Projects" sub="Click a project to see the problem, how I built it and the results. Key skills are highlighted in green." />
      <Reveal className="mb-8 -mx-5 overflow-x-auto px-5">
        <div className="flex w-max gap-2" role="tablist">
          {CATS.map(([id, l]) => {
            const n = id === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.cat === id).length;
            return (
              <button key={id} role="tab" aria-selected={cat === id} onClick={() => setCat(id)}
                className={cx('inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm transition', cat === id ? 'bg-white text-black' : 'border border-white/10 text-slate-300 hover:border-white/25 hover:text-white')}>
                {l}<span className={cx('font-mono text-[11px]', cat === id ? 'text-black/50' : 'text-slate-500')}>{n}</span>
              </button>
            );
          })}
        </div>
      </Reveal>
      <div key={cat} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p, k) => <ProjectCard key={p.id} p={p} k={k} onOpen={onOpen} />)}
      </div>
    </section>
  );
}

function ProjectPanel({ p, onClose }) {
  return (
    <Modal open={!!p} onClose={onClose} side label={p?.title}>
      {p && (
        <>
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.06] bg-[#0d0f14]/90 px-5 py-3 backdrop-blur-xl md:px-7">
            <span className="text-[13px] text-slate-500">Project details</span>
            <CloseBtn onClick={onClose} />
          </div>
          <div className="px-5 pb-10 pt-6 md:px-7">
            <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300"><p.icon className="h-5 w-5" /></span><Status s={p.status} /></div>
            <p className="mt-5 font-mono text-[12px] text-slate-500">{p.kicker}</p>
            <h3 className="mt-1 text-balance text-2xl font-semibold leading-tight text-white md:text-3xl">{p.title}</h3>
            <p className="mt-3 text-[16px] leading-relaxed text-slate-200"><Rich text={p.blurb} /></p>
            <div className="mt-5 flex flex-wrap gap-1.5">{p.stack.map((s) => <Tag key={s}>{s}</Tag>)}</div>

            {[['Problem', <p key="a" className="text-[15px] leading-relaxed text-slate-300">{p.problem}</p>],
              ['How it was built', <ul key="b" className="space-y-2.5">{p.approach.map((a, k) => <li key={k} className="flex gap-3 text-[15px] leading-relaxed text-slate-300"><ChevronRight className="mt-1 h-4 w-4 flex-none text-emerald-400/70" /><span><Rich text={a} /></span></li>)}</ul>],
              p.results.length > 0 && ['Results', <ul key="c" className="space-y-2.5">{p.results.map((a, k) => <li key={k} className="flex gap-3 text-[15px] leading-relaxed text-slate-300"><Check className="mt-1 h-4 w-4 flex-none text-emerald-300" /><span><Rich text={a} /></span></li>)}</ul>],
              p.honest && ['Limitations and next steps', <p key="d" className="rounded-xl bg-amber-400/[0.06] p-4 text-[15px] leading-relaxed text-amber-100/80 ring-1 ring-amber-300/15">{p.honest}</p>],
            ].filter(Boolean).map(([h, body]) => (
              <div key={h} className="mt-8"><h4 className="mb-3 text-[13px] font-medium text-emerald-300">{h}</h4>{body}</div>
            ))}

            <div className="mt-10 flex flex-wrap gap-3">
              <a href={LINKS.github} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-medium text-black transition hover:bg-emerald-300"><GithubIcon />Code on GitHub</a>
              <button onClick={() => { onClose(); setTimeout(() => go('contact'), 200); }} className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm text-white transition hover:bg-white/[0.06]">Ask me about it</button>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}

/* ───────────────────────────── JOURNEY ───────────────────────────── */

function Journey() {
  const [open, setOpen] = useState(4);
  const total = JOURNEY.reduce((a, j) => a + j.items.length, 0);
  return (
    <section id="journey">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <SectionHead id="journey" label="journey" title="From tic-tac-toe to DRDO" sub={`Everything I’ve built while learning, ${total} projects in order. The small ones are how I got here.`} />
        <div className="relative">
          <div className="absolute left-0 right-0 top-[22px] hidden h-px bg-white/10 md:block" />
          <div className="absolute left-0 top-[22px] hidden h-px origin-left bg-gradient-to-r from-emerald-400/0 via-emerald-400/60 to-emerald-400 md:block" style={{ width: `${(open / (JOURNEY.length - 1)) * 100}%`, transition: 'width .5s ease' }} />
          <div className="grid gap-3 md:grid-cols-5">
            {JOURNEY.map((j, k) => (
              <Reveal key={k} delay={k * 80}>
                <button onClick={() => setOpen(k)} aria-expanded={open === k} className="group flex w-full items-center gap-3 text-left md:flex-col md:items-start">
                  <span className={cx('relative grid h-11 w-11 flex-none place-items-center rounded-full border transition', k <= open ? 'border-emerald-400/60 bg-[#0d1512] text-emerald-300' : 'border-white/10 bg-[#0d0f14] text-slate-500 group-hover:text-slate-300')}>
                    <j.icon className="h-4 w-4" />
                    {j.now && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-4 ring-[#08090c]" />}
                  </span>
                  <span>
                    <span className={cx('block text-[15px] font-medium transition', open === k ? 'text-white' : 'text-slate-400 group-hover:text-slate-200')}>{j.stage}</span>
                    <span className="font-mono text-[12px] text-slate-500">{j.items.length} projects{j.now ? ' · now' : ''}</span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
        <Glass key={open} className="mt-8 animate-fade p-5 md:p-7">
          <p className="max-w-2xl text-[16px] leading-relaxed text-slate-300">{JOURNEY[open].text}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {JOURNEY[open].items.map((it, k) => (
              <span key={it} style={{ animationDelay: `${k * 35}ms` }} className="animate-rise inline-flex items-center gap-2 rounded-lg bg-white/[0.04] px-3 py-1.5 font-mono text-[13px] text-slate-200 ring-1 ring-white/[0.08]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/70" />{it}
              </span>
            ))}
          </div>
        </Glass>
      </div>
    </section>
  );
}

/* ───────────────────────────── AI-NATIVE ───────────────────────────── */

function AINative() {
  const flow = [
    ['Plan', 'Write down what done looks like'],
    ['Build', 'Claude Code writes and runs it'],
    ['Review', 'CodeRabbit reviews the code'],
    ['Ship', 'Vercel deploys on merge'],
  ];
  return (
    <section id="ai" className="relative overflow-hidden border-y border-white/[0.06] bg-white/[0.012]">
      <div className="pointer-events-none absolute right-0 top-20 h-80 w-80 animate-drift rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-5 py-20 md:py-28">
        <SectionHead id="ai" title="AI toolkit"
          sub="I’ve used Claude every day for the last eight months, for real projects, not just autocomplete. Here’s how AI fits into the way I build, review and ship." />

        <Reveal>
          <div className="mb-8 flex flex-wrap gap-2">
            {AI_TOOLS.map((t) => (
              <span key={t} className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[14px] text-slate-100 transition hover:border-emerald-400/40 hover:text-emerald-200">{t}</span>
            ))}
          </div>
        </Reveal>

        <Reveal>
          <Glass className="mb-4 p-4 md:p-5">
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {flow.map(([t, d], k) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-emerald-400/10 text-[14px] font-semibold text-emerald-300">{k + 1}</span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold text-white">{t}</span>
                    <span className="block text-[13px] text-slate-400">{d}</span>
                  </span>
                  {k < flow.length - 1 && <ArrowRight className="ml-auto hidden h-4 w-4 flex-none text-slate-600 lg:block" />}
                </li>
              ))}
            </ol>
          </Glass>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AI_SKILLS.map((a, k) => (
            <Reveal key={a.title} delay={(k % 3) * 70}>
              <Glass className="group flex h-full flex-col p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-400/30 md:p-6">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300 transition group-hover:scale-110"><a.icon className="h-5 w-5" /></span>
                <h3 className="mt-4 text-[17px] font-semibold text-white">{a.title}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-slate-300"><Rich text={a.body} /></p>
                {a.proof && <p className="mt-4 border-t border-white/[0.06] pt-3 text-[13px] text-slate-400"><span className="text-emerald-300">Used in:</span> {a.proof}</p>}
              </Glass>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────── SKILLS ───────────────────────────── */

function Skills({ onOpen }) {
  const [hover, setHover] = useState(null);
  const byId = useMemo(() => Object.fromEntries(PROJECTS.map((p) => [p.id, p])), []);
  return (
    <section id="skills" className="mx-auto max-w-6xl px-5 pb-20 md:pb-28">
      <SectionHead id="skills" label="stack" title="Skills" sub="Tap a skill to see where I used it." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SKILLS.map((g, k) => (
          <Reveal key={g.group} delay={(k % 3) * 70}>
            <Glass className="h-full p-5">
              <div className="mb-4 flex items-center gap-2.5"><g.icon className="h-4 w-4 text-emerald-300" /><h3 className="text-[15px] font-semibold text-white">{g.group}</h3></div>
              <div className="flex flex-wrap gap-1.5">
                {g.items.map(([s, proof]) => {
                  const key = g.group + s; const on = hover === key;
                  return (
                    <button key={s} onMouseEnter={() => setHover(key)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(key)} onBlur={() => setHover(null)} onClick={() => setHover(on ? null : key)}
                      className={cx('rounded-md px-2.5 py-1 font-mono text-[12.5px] ring-1 transition', on ? 'bg-emerald-400/15 text-emerald-200 ring-emerald-400/40' : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:text-white')}>
                      {s}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 min-h-[22px] text-[13px]">
                {(() => {
                  const it = g.items.find(([s]) => hover === g.group + s);
                  if (!it) return <span className="text-slate-600">—</span>;
                  const ids = it[1].split(',').map((x) => x.trim()).filter(Boolean);
                  return ids.length ? (
                    <span className="animate-fade text-slate-400">Used in{' '}{ids.map((id, j) => byId[id] ? <button key={id} onClick={() => onOpen(byId[id])} className="text-emerald-300 underline-offset-4 hover:underline">{byId[id].title.split(':')[0]}{j < ids.length - 1 ? ', ' : ''}</button> : null)}</span>
                  ) : <span className="animate-fade text-slate-500">From coursework and practice.</span>;
                })()}
              </div>
            </Glass>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────────── CREDENTIALS ───────────────────────────── */

function Credentials() {
  const [c, setC] = useState(null);
  return (
    <section id="credentials" className="border-y border-white/[0.06] bg-white/[0.012]">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <SectionHead id="credentials" label="credentials" title="Certificates and achievements" sub="Click a certificate to see the original." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CERTS.map((x, k) => (
            <Reveal key={x.id} delay={(k % 3) * 70} className={x.featured ? 'sm:col-span-2 lg:col-span-1 lg:row-span-2' : ''}>
              <button onClick={() => setC(x)} className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] text-left transition duration-300 hover:-translate-y-1 hover:border-emerald-400/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400">
                <div className={cx('relative overflow-hidden bg-white/[0.02]', x.featured ? 'aspect-[4/3] lg:aspect-auto lg:flex-1' : 'aspect-[16/9]')}>
                  <img src={x.img} alt="" className="h-full w-full object-cover object-top opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-100" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d11] via-[#0b0d11]/30 to-transparent" />
                  {x.featured && <span className="absolute bottom-3 left-4"><Tag tone="accent">Rated Outstanding</Tag></span>}
                </div>
                <div className="flex items-start gap-3 p-5">
                  <x.icon className="mt-0.5 h-4 w-4 flex-none text-emerald-300" />
                  <div className="flex-1">
                    <h3 className="text-[15px] font-semibold leading-snug text-white">{x.title}</h3>
                    <p className="mt-1 text-[13px] text-slate-400">{x.issuer}</p>
                  </div>
                  <span className="whitespace-nowrap font-mono text-[12px] text-slate-500">{x.when}</span>
                </div>
              </button>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACHIEVEMENTS.map(([v, l], k) => (
            <Reveal key={k} delay={k * 60}>
              <div className="h-full rounded-2xl border border-white/[0.06] p-5 transition hover:border-white/15">
                <Trophy className="h-4 w-4 text-amber-300/80" />
                <div className="mt-3 font-mono text-2xl text-white">{v}</div>
                <p className="mt-1 text-[14px] leading-snug text-slate-400">{l}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <Modal open={!!c} onClose={() => setC(null)} side label={c?.title}>
        {c && (
          <>
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.06] bg-[#0d0f14]/90 px-5 py-3 backdrop-blur-xl">
              <span className="text-[13px] text-slate-500">Certificate</span><CloseBtn onClick={() => setC(null)} />
            </div>
            <div className="p-5 md:p-7">
              <img src={c.img} alt={c.title + ' certificate'} className="w-full rounded-xl ring-1 ring-white/10" />
              {c.extra && <img src={c.extra} alt="Participation certificate" className="mt-3 w-full rounded-xl ring-1 ring-white/10" />}
              <p className="mt-6 font-mono text-[12px] text-emerald-300">{c.issuer}</p>
              <h3 className="mt-1 text-2xl font-semibold leading-tight text-white">{c.title}</h3>
              <dl className="mt-6 divide-y divide-white/[0.06] border-y border-white/[0.06]">
                {c.rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-3 py-3 text-[14px]"><dt className="text-slate-500">{k}</dt><dd className="text-slate-200">{v}</dd></div>
                ))}
              </dl>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
}

/* ───────────────────────────── CONTACT ───────────────────────────── */

function Contact() {
  const [f, setF] = useState({ name: '', from: '', msg: '' });
  const [state, setState] = useState('idle');
  const [copied, setCopied] = useState(false);
  const mail = `mailto:${LINKS.email}?subject=${encodeURIComponent('Hello from ' + (f.name || 'your portfolio'))}&body=${encodeURIComponent(f.msg + (f.from ? `\n\n— ${f.name} (${f.from})` : ''))}`;
  const copy = async (t) => { try { await navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard refused */ } };
  const field = 'h-12 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 text-[16px] text-white placeholder:text-slate-500 transition focus:border-emerald-400/60 focus:bg-white/[0.05] focus:outline-none';
  return (
    <section id="contact" className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <div className="grid gap-10 lg:grid-cols-[.9fr_1.1fr]">
        <div>
          <SectionHead id="contact" label="contact" title="Get in touch" sub="I’m looking for roles in computer vision, AI and full-stack development. Email is the quickest way to reach me." />
          <Reveal className="space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
              <Mail className="h-5 w-5 flex-none text-emerald-300" />
              <a href={`mailto:${LINKS.email}`} className="min-w-0 flex-1 truncate text-[15px] text-white hover:text-emerald-300">{LINKS.email}</a>
              <button onClick={() => copy(LINKS.email)} className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-[13px] text-slate-300 transition hover:bg-white/10">{copied ? <><Check className="h-4 w-4 text-emerald-300" />Copied</> : <><Copy className="h-4 w-4" />Copy</>}</button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <a href={LINKS.github} target="_blank" rel="noreferrer" className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 transition hover:border-white/20"><GithubIcon className="h-5 w-5 text-white" /><span className="flex-1 text-[14px] text-slate-200">GitHub</span><ArrowUpRight className="h-4 w-4 text-slate-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" /></a>
              <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 transition hover:border-white/20"><LinkedinIcon className="h-5 w-5 text-white" /><span className="flex-1 text-[14px] text-slate-200">LinkedIn</span><ArrowUpRight className="h-4 w-4 text-slate-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" /></a>
            </div>
          </Reveal>
        </div>
        <Reveal delay={100}>
          <Glass className="p-5 md:p-7">
            {state === 'ready' ? (
              <div className="animate-fade py-6 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-400/10 text-emerald-300"><Send className="h-5 w-5" /></span>
                <h3 className="mt-4 text-lg font-semibold text-white">Your message is ready</h3>
                <p className="mx-auto mt-2 max-w-sm text-[14px] text-slate-400">Open it in your email app to send, or copy it and paste it into an email to {LINKS.email}.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <a href={mail} className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-black hover:bg-emerald-300"><Mail className="h-4 w-4" />Open email app</a>
                  <button onClick={() => copy(f.msg)} className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm text-white hover:bg-white/[0.06]"><Copy className="h-4 w-4" />{copied ? 'Copied' : 'Copy message'}</button>
                  <button onClick={() => setState('idle')} className="inline-flex h-11 items-center px-3 text-sm text-slate-400 hover:text-white">Edit</button>
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); if (f.msg.trim()) setState('ready'); }} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block"><span className="mb-1.5 block text-[13px] text-slate-400">Name</span><input id="c-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} placeholder="Your name" autoComplete="name" /></label>
                  <label className="block"><span className="mb-1.5 block text-[13px] text-slate-400">Email</span><input id="c-email" type="email" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} className={field} placeholder="you@company.com" autoComplete="email" /></label>
                </div>
                <label className="block"><span className="mb-1.5 block text-[13px] text-slate-400">Message</span>
                  <textarea id="c-msg" required rows={5} value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} className={cx(field, 'h-auto resize-none py-3')} placeholder="What are you building?" /></label>
                <button type="submit" className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-black transition hover:bg-emerald-300">Write to Keshav <Send className="h-4 w-4 transition group-hover:translate-x-0.5" /></button>
              </form>
            )}
          </Glass>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────────── RÉSUMÉ MODAL ───────────────────────────── */

function Resume({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} label="Résumé">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3 md:px-7"><span className="font-mono text-[12px] text-slate-500">resume.pdf · summary</span><CloseBtn onClick={onClose} /></div>
      <div className="p-5 md:p-7">
        <h3 className="text-2xl font-semibold text-white">Keshav Goel</h3>
        <p className="mt-1 text-[14px] text-slate-400">B.Tech CSE, Graphic Era Hill University, Dehradun · CGPA 8.40/10</p>
        {[['Experience', ['Research Intern, IRDE DRDO Dehradun · Jun–Aug 2026 · rated Outstanding', 'Freelance QA tester, TeamSeafarers · Oct 2026', 'Developer, IRDE Internship Management Portal (part-time)', 'Cyber Security Intern, InternsElite · May–Jul 2024']],
          ['Research', ['Image Reconstruction of Occluded Armoured Vehicles in Dusty Environment Using Segmentation Approach · submitted to an Elsevier journal (IF 9.4)']],
          ['Selected projects', ['EdgeGuard IoT security gateway', 'Driver drowsiness detection', 'AI teaching assistant for lecture videos (in progress)', 'JoroSe grocery app (in progress)']],
          ['Education', ['B.Tech CSE · 2023–present · 8.40/10', 'Class XII, CBSE · 2023 · 89.00%', 'Class X, CBSE · 2021 · 80.20%']],
        ].map(([h, xs]) => (
          <div key={h} className="mt-6">
            <h4 className="mb-2 text-[13px] font-medium text-emerald-300">{h}</h4>
            <ul className="space-y-1.5">{xs.map((x) => <li key={x} className="flex gap-2.5 text-[14px] leading-relaxed text-slate-300"><span className="mt-2 h-1 w-1 flex-none rounded-full bg-slate-500" />{x}</li>)}</ul>
          </div>
        ))}
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={`mailto:${LINKS.email}?subject=${encodeURIComponent('Résumé request')}`} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-medium text-black hover:bg-emerald-300"><Mail className="h-4 w-4" />Request full PDF</a>
          <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm text-white hover:bg-white/[0.06]"><LinkedinIcon />LinkedIn</a>
        </div>
      </div>
    </Modal>
  );
}

/* ───────────────────────────── APP ───────────────────────────── */

export default function App() {
  const [proj, setProj] = useState(null);
  const [palette, setPalette] = useState(false);
  const [resume, setResume] = useState(false);
  const openResume = useCallback(() => { if (LINKS.resume) window.open(LINKS.resume, '_blank'); else setResume(true); }, []);

  useEffect(() => {
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((v) => !v); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const actions = useMemo(() => [
    ...NAV.map(([id, l]) => ({ label: l, hint: 'section', icon: ChevronRight, run: () => go(id) })),
    { label: 'Skills', hint: 'section', icon: ChevronRight, run: () => go('skills') },
    { label: 'AI skills: Claude Code, CodeRabbit, Vercel', hint: 'section', icon: Bot, run: () => go('ai') },
    ...PROJECTS.map((p) => ({ label: p.title, hint: 'project', icon: p.icon, run: () => setProj(p) })),
    { label: 'Résumé', hint: 'open', icon: FileText, run: openResume },
    { label: 'GitHub & LinkedIn', hint: 'links', icon: Workflow, run: () => go('contact') },
    { label: 'Email Keshav', hint: LINKS.email, icon: Mail, run: () => go('contact') },
  ], [openResume]);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#08090c] font-sans text-slate-200 antialiased selection:bg-emerald-400/30 selection:text-white">
      <Nav onPalette={() => setPalette(true)} onResume={openResume} />
      <main>
        <Hero onOpenProject={setProj} onResume={openResume} />
        <Experience />
        <Research onOpen={() => setProj(PROJECTS[0])} />
        <Projects onOpen={setProj} />
        <AINative />
        <Journey />
        <Skills onOpen={setProj} />
        <Credentials />
        <Contact />
      </main>
      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-[13px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Keshav Goel. Built in Dehradun.</span>
          <span className="font-mono">React · Tailwind · Lucide · press <kbd className="rounded bg-white/10 px-1.5 text-slate-300">⌘K</kbd></span>
        </div>
      </footer>
      <ProjectPanel p={proj} onClose={() => setProj(null)} />
      <Palette open={palette} onClose={() => setPalette(false)} actions={actions} />
      <Resume open={resume} onClose={() => setResume(false)} />
    </div>
  );
}
