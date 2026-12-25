import {
  ArrowDown,
  ArrowUpRight,
  BarChart3,
  Bot,
  BrainCircuit,
  Check,
  ChevronRight,
  Code2,
  Download,
  Github,
  Linkedin,
  Mail,
  Map,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Sparkles,
  UserRound,
  Volume2,
  VolumeX,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { MiraGroundedAction, MiraGroundedResponse } from "@/data/miraContract";

const resumePath = "/manus-storage/bmahesh_cfffa965.pdf";
const miraAudio = [
  "/manus-storage/mira-welcome_643d03f4.wav",
  "/manus-storage/mira-work_9460607c.wav",
  "/manus-storage/mira-toolkit_77b7dc87.wav",
  "/manus-storage/mira-experience_4aac6681.wav",
  "/manus-storage/mira-contact_3c1477ed.wav",
  "/manus-storage/mira-introduction_855a712e.wav",
  "/manus-storage/mira-availability_676a15be.wav",
  "/manus-storage/mira-collaboration_2caaeb4a.wav",
  "/manus-storage/mira-help_5a57516e.wav",
];

const navItems = [
  { label: "About", id: "about" },
  { label: "Work", id: "work" },
  { label: "Skills", id: "skills" },
  { label: "Contact", id: "contact" },
];

const skills = [
  { label: "Python", type: "01" },
  { label: "TensorFlow", type: "02" },
  { label: "Computer Vision", type: "03" },
  { label: "Scikit-learn", type: "04" },
  { label: "OpenCV", type: "05" },
  { label: "FastAPI", type: "06" },
  { label: "SQL / MongoDB", type: "07" },
  { label: "Pandas + NumPy", type: "08" },
];

const guideSteps = [
  { target: "about", eyebrow: "01 / Welcome", title: "Start with the signal.", body: "This is Maheshwaran — an AI/ML engineer focused on turning data, vision, and real-world utility into thoughtful systems." },
  { target: "work", eyebrow: "02 / Selected work", title: "See intelligence in motion.", body: "Explore two AI builds and one data-science case study: emotion-aware music, safer routes, and decisions made clearer through data." },
  { target: "skills", eyebrow: "03 / The toolkit", title: "Meet the working stack.", body: "Python, TensorFlow, OpenCV, Scikit-learn, FastAPI, SQL, MongoDB, Pandas, and NumPy are the tools behind the work." },
  { target: "experience", eyebrow: "04 / Experience", title: "See the real-world loop.", body: "At Techvolt, Maheshwaran worked across 5,000+ records, building regression and classification models and translating the results into 10+ visual reports." },
  { target: "contact", eyebrow: "05 / Next step", title: "Start a useful conversation.", body: "Have a problem worth exploring? Send Maheshwaran an email or use the contact details to start a conversation." },
];

type MiraMessage = { from: "mira" | "recruiter"; text: string; action?: "resume"; actions?: MiraGroundedAction[] };
type MiraResponse = { text: string; action?: "resume"; audioStep?: number };

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("about");
  const [copied, setCopied] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [volume, setVolume] = useState(0.9);
  const [chatInput, setChatInput] = useState("");
  const [isAnswering, setIsAnswering] = useState(false);
  const [chatMessages, setChatMessages] = useState<MiraMessage[]>([
    { from: "mira", text: "Hi, I’m Mira. Ask me to open a project, explain the stack, or show Maheshwaran’s experience." },
  ]);
  const miraAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const sections = navItems
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0.1, 0.3, 0.6] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      miraAudioRef.current?.pause();
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("maheshwaranbabu726@gmail.com");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = "mailto:maheshwaranbabu726@gmail.com";
    }
  };

  const handleNav = (id: string) => {
    scrollToId(id);
    setMenuOpen(false);
  };

  const speakGuide = (text: string) => {
    const stepIndex = guideSteps.findIndex((step) => `${step.title} ${step.body}` === text);
    if (stepIndex >= 0) playMiraAudio(stepIndex);
  };

  const playMiraAudio = (stepIndex: number) => {
    const audio = miraAudioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    audio.src = miraAudio[stepIndex];
    audio.volume = volume;
    setIsSpeaking(true);
    audio.play().catch(() => setIsSpeaking(false));
  };

  const handleVolumeChange = (value: number) => {
    setVolume(value);
    if (miraAudioRef.current) miraAudioRef.current.volume = value;
  };

  const replayVoice = () => {
    if (miraAudioRef.current?.src) {
      miraAudioRef.current.currentTime = 0;
      miraAudioRef.current.volume = volume;
      setIsSpeaking(true);
      miraAudioRef.current.play().catch(() => setIsSpeaking(false));
    } else {
      playMiraAudio(tourIndex);
    }
  };

  const toggleVoice = () => {
    if (isSpeaking) {
      miraAudioRef.current?.pause();
      setIsSpeaking(false);
      return;
    }
    playMiraAudio(tourIndex);
  };

  const playDynamicAudio = (audioUrl: string | null | undefined) => {
    if (!audioUrl || !miraAudioRef.current) return;
    const audio = miraAudioRef.current;
    audio.pause();
    audio.src = audioUrl;
    audio.currentTime = 0;
    audio.volume = volume;
    setIsSpeaking(true);
    audio.play().catch(() => setIsSpeaking(false));
  };

  const applyMiraAction = (action: MiraGroundedAction) => {
    if (action.type === "open_section" && action.sectionId) scrollToId(action.sectionId);
    if (action.type === "contact") scrollToId(action.sectionId || "contact");
  };

  const answerRecruiter = (question: string): MiraResponse => {
    const q = question.toLowerCase();
    if (q.includes("emotion") || q.includes("music") || q.includes("facial") || q.includes("computer vision")) {
      jumpToGuideStep(1);
      return { text: "Opening Emotion-Based Music Recommendation. It uses facial emotion recognition with Inception v3, OpenCV, TensorFlow, and Python to connect a detected mood with a playlist.", audioStep: 1 };
    }
    if (q.includes("route") || q.includes("safe") || q.includes("geospatial") || q.includes("map")) {
      jumpToGuideStep(1);
      return { text: "Here is Route 360. It combines traffic, incidents, weather, and routing data to create a safer, clearer decision layer for Indian roads.", audioStep: 1 };
    }
    if (q.includes("experience") || q.includes("background") || q.includes("resume") || q.includes("education") || q.includes("internship")) {
      jumpToGuideStep(3);
      return { text: "Opening the experience section. Maheshwaran is an AI/ML engineer studying at PPG Institute of Technology and completed a Data Science internship at Techvolt, working across 5,000+ records and 10+ visual reports.", action: "resume", audioStep: 3 };
    }
    if (q.includes("data") || q.includes("techvolt") || q.includes("5000") || q.includes("regression") || q.includes("classification")) {
      jumpToGuideStep(3);
      return { text: "Opening the experience section. At Techvolt, Maheshwaran analyzed 5,000+ records, built regression and classification models, and created 10+ visual reports.", action: "resume", audioStep: 3 };
    }
    if (q.includes("skill") || q.includes("stack") || q.includes("technology") || q.includes("technolog")) {
      jumpToGuideStep(2);
      return { text: "Opening the toolkit. The core stack includes Python, TensorFlow, OpenCV, Scikit-learn, FastAPI, SQL, MongoDB, Pandas, and NumPy.", audioStep: 2 };
    }
    if (q.includes("contact") || q.includes("email") || q.includes("hire") || q.includes("reach")) {
      jumpToGuideStep(4);
      return { text: "Taking you to contact. Maheshwaran is open to thoughtful conversations about AI, computer vision, data, and useful product ideas.", audioStep: 4 };
    }
    if (q.includes("who") || q.includes("about")) {
      jumpToGuideStep(0);
      return { text: "Maheshwaran is an AI/ML engineer from Erode, India, focused on practical machine learning, computer vision, and data-driven experiences.", audioStep: 5 };
    }
    if (q.includes("available") || q.includes("opportunity") || q.includes("recruit") || q.includes("open to")) {
      jumpToGuideStep(4);
      return { text: "Maheshwaran is open to thoughtful conversations about AI, computer vision, data, internships, and useful product ideas. Use the contact section to start a conversation.", audioStep: 6 };
    }
    if (q.includes("strength") || q.includes("approach") || q.includes("collaborat") || q.includes("build") || q.includes("work with")) {
      jumpToGuideStep(0);
      return { text: "Maheshwaran enjoys building useful systems where data, vision, and real-world utility meet. His strongest work combines careful analysis with practical product thinking.", audioStep: 7 };
    }
    return { text: "I can show the music recommendation project, explain Route 360, describe the technology stack, share Maheshwaran's experience, or take you to contact.", audioStep: 8 };
  };

  const submitRecruiterQuestion = async (question: string) => {
    if (!question || isAnswering) return;
    setChatMessages((messages) => [...messages, { from: "recruiter", text: question }]);
    setChatInput("");
    setIsAnswering(true);

    try {
      const response = await fetch("/api/mira/answer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          question,
          conversation: chatMessages.slice(-6).map((message) => ({ role: message.from === "mira" ? "assistant" : "user", content: message.text })),
          context: { activeSection, activeProjectId: null },
        }),
      });
      const payload = await response.json() as Partial<MiraGroundedResponse>;
      if (typeof payload.answer === "string" && payload.grounding && Array.isArray(payload.actions)) {
        setChatMessages((messages) => [...messages, { from: "mira", text: payload.answer as string, actions: payload.actions as MiraGroundedAction[] }]);
        payload.actions.forEach((action) => applyMiraAction(action));
        playDynamicAudio(payload.audio?.audioUrl);
        return;
      }
    } catch {
      // The static preview may not expose the production API route; use local Mira below.
    } finally {
      setIsAnswering(false);
    }

    const localResponse = answerRecruiter(question);
    setChatMessages((messages) => [...messages, { from: "mira", text: localResponse.text, action: localResponse.action }]);
    if (localResponse.audioStep !== undefined) playMiraAudio(localResponse.audioStep);
  };

  const handleChatSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitRecruiterQuestion(chatInput.trim());
  };

  const openGuide = () => setGuideOpen(true);
  const closeGuide = () => {
    setGuideOpen(false);
    setTourActive(false);
    miraAudioRef.current?.pause();
    setIsSpeaking(false);
  };
  const startTour = () => {
    setTourIndex(0);
    setTourActive(true);
    setGuideOpen(true);
    playMiraAudio(0);
    window.setTimeout(() => scrollToId(guideSteps[0].target), 80);
  };
  const moveTour = (direction: 1 | -1) => {
    const nextIndex = tourIndex + direction;
    if (nextIndex >= guideSteps.length) {
      closeGuide();
      return;
    }
    const safeIndex = Math.max(0, nextIndex);
    setTourIndex(safeIndex);
    setTourActive(true);
    scrollToId(guideSteps[safeIndex].target);
    playMiraAudio(safeIndex);
  };
  const jumpToGuideStep = (index: number) => {
    setTourIndex(index);
    setTourActive(true);
    setGuideOpen(true);
    scrollToId(guideSteps[index].target);
    playMiraAudio(index);
  };
  const activeGuideStep = guideSteps[tourIndex];

  return (
    <div className="site-shell">
      <div className="grain" aria-hidden="true" />
      <header className="site-header">
        <a className="brand-mark" href="#about" aria-label="Maheshwaran B home">
          <span className="brand-dot" />
          <span>MB<span className="brand-slash">/</span>AI</span>
        </a>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={activeSection === item.id ? "nav-link active" : "nav-link"}
              onClick={() => handleNav(item.id)}
            >
              <span>{item.label}</span>
              <span className="nav-index">0{navItems.indexOf(item) + 1}</span>
            </button>
          ))}
        </nav>
        <a className="header-cta" href="mailto:maheshwaranbabu726@gmail.com">
          Let&apos;s talk <ArrowUpRight size={16} />
        </a>
        <button
          className="menu-toggle"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {menuOpen && (
        <div className="mobile-nav" aria-label="Mobile navigation">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => handleNav(item.id)}>
              <span>0{navItems.indexOf(item) + 1}</span>
              {item.label}
              <ChevronRight size={17} />
            </button>
          ))}
          <a href="mailto:maheshwaranbabu726@gmail.com" onClick={() => setMenuOpen(false)}>
            Start a conversation <ArrowUpRight size={17} />
          </a>
        </div>
      )}

      <main>
        <section id="about" className={`hero section-pad ${tourActive && activeGuideStep.target === "about" ? "tour-focus" : ""}`}>
          <div className="hero-copy">
            <div className="eyebrow reveal-up"><span className="eyebrow-line" /> AI/ML Engineer · Erode, India</div>
            <h1 className="hero-title reveal-up delay-1">
              Building intelligence
              <span className="hero-title-accent"> that feels human.</span>
            </h1>
            <p className="hero-lede reveal-up delay-2">
              I&apos;m Maheshwaran — an AI/ML engineer drawn to the space where data, vision, and real-world utility meet. I turn complex signals into clear, useful experiences.
            </p>
            <div className="hero-actions reveal-up delay-3">
              <button className="button button-accent" onClick={() => scrollToId("work")}>
                Explore my work <ArrowDown size={17} />
              </button>
              <a className="text-link" href={resumePath} target="_blank" rel="noreferrer">
                <Download size={16} /> Download resume
              </a>
            </div>
            <div className="hero-proof reveal-up delay-4">
              <div className="proof-item"><strong>02</strong><span>AI projects shipped</span></div>
              <div className="proof-item"><strong>05k+</strong><span>records modeled</span></div>
              <div className="proof-item"><strong>10+</strong><span>insights visualized</span></div>
            </div>
          </div>

          <div className="hero-visual reveal-up delay-2" aria-label="Abstract neural signal graphic with reserved profile photo space">
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />
            <div className="visual-grid" />
            <div className="visual-core"><BrainCircuit size={76} strokeWidth={1.1} /></div>
            <div className="hero-portrait-slot">
              <div className="portrait-slot-art"><UserRound size={34} strokeWidth={1.1} /></div>
              <span className="portrait-slot-label">YOUR PHOTO</span>
              <small>portrait / 01</small>
            </div>
            <span className="signal-tag tag-a">VISION / 01</span>
            <span className="signal-tag tag-b">SIGNAL → SENSE</span>
            <span className="signal-tag tag-c">REAL-TIME</span>
            <span className="signal-node node-a" />
            <span className="signal-node node-b" />
            <span className="signal-node node-c" />
            <div className="visual-caption"><span className="status-pulse" /> systems curious, always</div>
          </div>
          <div className="scroll-cue"><span>SCROLL TO DISCOVER</span><ArrowDown size={15} /></div>
        </section>

        <section id="work" className={`work-section section-pad ${tourActive && activeGuideStep.target === "work" ? "tour-focus" : ""}`}>
          <div className="section-heading">
            <div><span className="section-kicker">02 / Selected work</span><h2>Curiosity, made<br /><em>practical.</em></h2></div>
            <p className="section-intro">Selected projects and field notes where machine learning leaves the notebook and starts paying attention to the world around it.</p>
          </div>

          <div className="project-stack">
            <article className="project-card project-card-dark">
              <div className="project-number">01</div>
              <div className="project-main">
                <div className="project-topline"><span>Computer Vision · Team Lead</span><span className="project-status"><span className="status-pulse" /> live pipeline</span></div>
                <h3>Emotion-Based<br /><span>Music Recommendation</span></h3>
                <p>A real-time facial emotion recognition pipeline that reads the moment and finds its soundtrack. Fine-tuned Inception v3, OpenCV capture loops, and playlists that respond to four human states.</p>
                <div className="tag-row"><span>TensorFlow</span><span>Inception v3</span><span>OpenCV</span><span>Python</span></div>
                <div className="project-link-row"><span>See the thinking</span><ArrowUpRight size={18} /></div>
              </div>
              <div className="project-visual emotion-visual">
                <div className="face-frame"><div className="face-eye eye-left" /><div className="face-eye eye-right" /><div className="face-smile" /></div>
                <div className="emotion-readout"><span>detected mood</span><strong>HAPPY</strong><small>confidence 0.87</small></div>
                <div className="equalizer"><i /><i /><i /><i /><i /><i /><i /></div>
              </div>
            </article>

            <article className="project-card project-card-paper">
              <div className="project-number">02</div>
              <div className="project-main">
                <div className="project-topline"><span>Geospatial AI · Developer</span><span className="project-status dark"><Map size={14} /> route intelligence</span></div>
                <h3>Route 360 —<br /><span>Safe Route Planner</span></h3>
                <p>Real-time route safety for Indian roads, fusing traffic, incidents, weather, and routing into one readable decision layer. Hazards surface before they become surprises.</p>
                <div className="tag-row dark-tags"><span>Leaflet.js</span><span>TomTom APIs</span><span>OSRM</span><span>OpenWeatherMap</span></div>
                <div className="project-link-row dark-link"><span>Trace the route</span><ArrowUpRight size={18} /></div>
              </div>
              <div className="project-visual map-visual">
                <div className="map-road road-one" /><div className="map-road road-two" /><div className="map-road road-three" />
                <span className="map-pin pin-one" /><span className="map-pin pin-two" /><span className="map-pin pin-three" />
                <div className="route-legend"><span className="legend-dot green" /> clear <span className="legend-dot amber" /> caution <span className="legend-dot red" /> hazard</div>
              </div>
            </article>

            <article className="project-card project-card-compact">
              <div className="project-number">03</div>
              <div className="project-main">
                <div className="project-topline"><span>Data Science · Techvolt internship</span><span className="project-status"><BarChart3 size={14} /> analysis layer</span></div>
                <h3>From raw rows<br /><span>to clear decisions.</span></h3>
                <p>End-to-end analysis across 5,000+ records: cleaning, exploratory analysis, feature engineering, model evaluation, and 10+ visual reports built to make patterns legible.</p>
                <div className="tag-row"><span>Regression</span><span>Classification</span><span>EDA</span><span>Matplotlib</span></div>
              </div>
              <div className="project-visual chart-visual">
                <div className="chart-label"><span>model readiness</span><strong>+ 28%</strong></div>
                <div className="chart-lines"><i /><i /><i /><i /><i /><i /><i /><i /></div>
                <div className="chart-axis"><span>01</span><span>05k+</span><span>records</span></div>
              </div>
            </article>
          </div>
        </section>

        <section id="skills" className={`skills-section section-pad ${tourActive && activeGuideStep.target === "skills" ? "tour-focus" : ""}`}>
          <div className="section-heading skills-heading">
            <div><span className="section-kicker">03 / The toolkit</span><h2>Tools for the<br /><em>unknown.</em></h2></div>
            <p className="section-intro">A practical stack, shaped by shipping projects end-to-end — from messy datasets and camera frames to APIs people can actually use.</p>
          </div>
          <div className="skills-layout">
            <div className="skill-list">
              {skills.map((skill) => (
                <div className="skill-row" key={skill.label}><span className="skill-index">{skill.type}</span><span className="skill-name">{skill.label}</span><ArrowUpRight size={17} /></div>
              ))}
            </div>
            <div className="skill-aside">
              <div className="skill-aside-icon"><Code2 size={22} /></div>
              <p>Good work is not just a model with a high score. It&apos;s a loop — observe, build, test, explain, improve.</p>
              <div className="skill-aside-meta"><span>01</span><span>research → reality</span></div>
            </div>
          </div>
          <div className="discipline-grid">
            <div><span>01</span><strong>Machine learning</strong><p>Regression, classification, evaluation</p></div>
            <div><span>02</span><strong>Computer vision</strong><p>Transfer learning, detection, inference</p></div>
            <div><span>03</span><strong>Data thinking</strong><p>Cleaning, EDA, feature engineering</p></div>
          </div>
        </section>

        <section id="experience" className={`experience-section section-pad ${tourActive && activeGuideStep.target === "experience" ? "tour-focus" : ""}`}>
          <div className="section-heading experience-heading">
            <div><span className="section-kicker">04 / Experience</span><h2>Learning by<br /><em>doing.</em></h2></div>
          </div>
          <div className="experience-card">
            <div className="experience-date">JUN 2025<br /><span>one month, real impact</span></div>
            <div className="experience-body"><span className="role-label">Data Science Intern · Techvolt</span><h3>Making data ready<br />for decisions.</h3><p>Developed and evaluated regression and classification models across 5,000+ records. Cleaned, explored, engineered, and translated the data into 10+ visual reports for more confident decisions.</p><div className="tag-row"><span>Python</span><span>NumPy</span><span>Pandas</span><span>Scikit-learn</span><span>Matplotlib</span></div></div>
            <div className="experience-mark"><BarChart3 size={54} strokeWidth={1} /><span>01 / 01</span></div>
          </div>
          <div className="education-strip"><div><span className="section-kicker">Education</span><strong>B.E. — Artificial Intelligence & Machine Learning</strong><span>PPG Institute of Technology · Coimbatore · 2023–present · CGPA 7.0</span></div><div className="education-score">7.0<span>CGPA</span></div></div>
        </section>

        <section id="contact" className={`contact-section section-pad ${tourActive && activeGuideStep.target === "contact" ? "tour-focus" : ""}`}>
          <div className="contact-visual"><div className="contact-spark"><Sparkles size={26} /></div><span className="contact-rotated">AVAILABLE FOR GOOD PROBLEMS</span></div>
          <div className="contact-copy"><span className="section-kicker">05 / Make something useful</span><h2>Have a signal<br />worth following?</h2><p>I&apos;m always up for thoughtful conversations about AI, computer vision, data, and the things they can unlock.</p><div className="contact-actions"><a className="button button-accent" href="mailto:maheshwaranbabu726@gmail.com">Send an email <Mail size={17} /></a><button className="text-link copy-button" onClick={handleCopyEmail}>{copied ? <><Check size={16} /> Copied to clipboard</> : <><MessageCircle size={16} /> Copy email</>}</button></div></div>
          <div className="contact-details"><a href="mailto:maheshwaranbabu726@gmail.com"><Mail size={17} /> maheshwaranbabu726@gmail.com</a><a href="tel:+918015976073"><Phone size={17} /> +91 80159 76073</a><span><MapPin size={17} /> Erode, India</span><div className="socials"><a aria-label="LinkedIn" href="https://www.linkedin.com" target="_blank" rel="noreferrer"><Linkedin size={18} /></a><a aria-label="GitHub" href="https://github.com" target="_blank" rel="noreferrer"><Github size={18} /></a></div></div>
        </section>
      </main>

      <div className={`guide-dock ${guideOpen ? "is-open" : ""}`}>
        {guideOpen && (
          <div className="guide-panel" role="dialog" aria-label="Mahesh's portfolio guide">
            <div className="guide-panel-topline"><span><span className={`status-pulse ${isSpeaking ? "speaking-pulse" : ""}`} /> MIRA / PORTFOLIO GUIDE</span><button onClick={closeGuide} aria-label="Close guide"><X size={16} /></button></div>
            {tourActive ? (
              <>
                <div className="guide-progress"><span style={{ width: `${((tourIndex + 1) / guideSteps.length) * 100}%` }} /></div>
                <div className="guide-persona-line"><span className="guide-persona-name">Mira</span><div className="guide-voice-controls"><button className="voice-button" onClick={toggleVoice} aria-label={isSpeaking ? "Pause Mira's female voice" : "Play Mira's female voice"}>{isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}{isSpeaking ? "pause voice" : "hear Mira · female"}</button><button className="voice-icon-button" onClick={replayVoice} aria-label="Replay Mira's female voice"><RotateCcw size={13} /></button></div></div>
                <label className="guide-volume"><Volume2 size={12} /><span>volume</span><input type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => handleVolumeChange(Number(event.target.value))} aria-label="Mira voice volume" /></label>
                <span className="guide-eyebrow">{activeGuideStep.eyebrow}</span>
                <h3>{activeGuideStep.title}</h3>
                <p>{activeGuideStep.body}</p>
                <div className="guide-actions"><button className="guide-secondary" onClick={() => moveTour(-1)} disabled={tourIndex === 0}>Back</button><button className="guide-primary" onClick={() => moveTour(1)}>{tourIndex === guideSteps.length - 1 ? "Finish tour" : "Next"}<ChevronRight size={15} /></button></div>
              </>
            ) : (
              <>
                <div className="guide-orb-small"><Bot size={22} /></div>
                <div className="guide-persona-line"><span className="guide-persona-name">Mira</span><span className="guide-persona-role">your portfolio guide</span></div>
                <span className="guide-eyebrow">Mahesh&apos;s Guide</span>
                <h3>Want the quick tour?</h3>
                <p>I can point out the work, tools, and experience behind this portfolio.</p>
                <button className="guide-primary guide-wide" onClick={startTour}>Start guided tour <ArrowUpRight size={15} /></button>
                <div className="guide-quick-links"><button onClick={() => jumpToGuideStep(1)}>Best project <ArrowUpRight size={13} /></button><button onClick={() => jumpToGuideStep(2)}>Tech stack <ArrowUpRight size={13} /></button><button onClick={() => jumpToGuideStep(4)}>Contact <ArrowUpRight size={13} /></button></div>
              </>
            )}
            <div className="guide-chat-divider"><span>ASK MIRA</span><span>grounded AI / verified only</span></div>
            <div className="guide-chat-log" aria-live="polite">
              {chatMessages.slice(-4).map((message, index) => <div className={`guide-message ${message.from}`} key={`${message.from}-${index}`}><span>{message.from === "mira" ? "M" : "YOU"}</span><div><p>{message.text}</p>{message.action === "resume" && <a className="guide-resume-action" href={resumePath} download><Download size={13} /> Download Resume</a>}{message.actions?.map((action, actionIndex) => action.type === "external_link" && action.url ? <a className="guide-resume-action" href={action.url} target="_blank" rel="noreferrer" key={`${action.type}-${actionIndex}`}><ArrowUpRight size={13} /> {action.label}</a> : action.type === "download_resume" ? <a className="guide-resume-action" href={resumePath} download key={`${action.type}-${actionIndex}`}><Download size={13} /> {action.label}</a> : <button className="guide-resume-action guide-action-button" onClick={() => applyMiraAction(action)} key={`${action.type}-${actionIndex}`}><ArrowUpRight size={13} /> {action.label}</button>)}</div></div>)}
              {isAnswering && <div className="guide-message mira"><span>M</span><div><p className="guide-thinking">Mira is checking the verified portfolio…</p></div></div>}
            </div>
            <div className="guide-chat-prompts"><button type="button" onClick={() => setChatInput("Show the music project")}>music project</button><button type="button" onClick={() => setChatInput("What technologies does he use?")}>tech stack</button><button type="button" onClick={() => setChatInput("Show his experience")}>experience</button></div>
            <form className="guide-chat-form" onSubmit={handleChatSubmit}><input value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Ask Mira about the portfolio…" aria-label="Ask Mira about the portfolio" /><button type="submit" aria-label="Send question"><Send size={15} /></button></form>
            <audio ref={miraAudioRef} onEnded={() => setIsSpeaking(false)} onError={() => setIsSpeaking(false)} preload="auto" aria-hidden="true" />
          </div>
        )}
        <button className="guide-trigger" onClick={guideOpen ? closeGuide : openGuide} aria-label={guideOpen ? "Close Mahesh's guide" : "Open Mahesh's guide"} aria-expanded={guideOpen}>
          <span className="guide-trigger-ring" />
          {guideOpen ? <X size={21} /> : <Bot size={21} />}
          <span className="guide-trigger-label">{guideOpen ? "close Mira" : "meet Mira"}</span>
        </button>
      </div>

      <footer className="site-footer"><div className="brand-mark"><span className="brand-dot" /><span>MB<span className="brand-slash">/</span>AI</span></div><span>Built with curiosity · 2025</span><span>React + Vite · <a href="#about">Back to top ↑</a></span></footer>
    </div>
  );
}
