import {
  ArrowDown,
  ArrowUpRight,
  BarChart3,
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
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

const resumePath = "/manus-storage/bmahesh_cfffa965.pdf";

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

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("about");
  const [copied, setCopied] = useState(false);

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
    return () => observer.disconnect();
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
        <section id="about" className="hero section-pad">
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

        <section id="work" className="work-section section-pad">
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

        <section id="skills" className="skills-section section-pad">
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

        <section className="experience-section section-pad">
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

        <section id="contact" className="contact-section section-pad">
          <div className="contact-visual"><div className="contact-spark"><Sparkles size={26} /></div><span className="contact-rotated">AVAILABLE FOR GOOD PROBLEMS</span></div>
          <div className="contact-copy"><span className="section-kicker">05 / Make something useful</span><h2>Have a signal<br />worth following?</h2><p>I&apos;m always up for thoughtful conversations about AI, computer vision, data, and the things they can unlock.</p><div className="contact-actions"><a className="button button-accent" href="mailto:maheshwaranbabu726@gmail.com">Send an email <Mail size={17} /></a><button className="text-link copy-button" onClick={handleCopyEmail}>{copied ? <><Check size={16} /> Copied to clipboard</> : <><MessageCircle size={16} /> Copy email</>}</button></div></div>
          <div className="contact-details"><a href="mailto:maheshwaranbabu726@gmail.com"><Mail size={17} /> maheshwaranbabu726@gmail.com</a><a href="tel:+918015976073"><Phone size={17} /> +91 80159 76073</a><span><MapPin size={17} /> Erode, India</span><div className="socials"><a aria-label="LinkedIn" href="https://www.linkedin.com" target="_blank" rel="noreferrer"><Linkedin size={18} /></a><a aria-label="GitHub" href="https://github.com" target="_blank" rel="noreferrer"><Github size={18} /></a></div></div>
        </section>
      </main>

      <footer className="site-footer"><div className="brand-mark"><span className="brand-dot" /><span>MB<span className="brand-slash">/</span>AI</span></div><span>Built with curiosity · 2025</span><span>React + Vite · <a href="#about">Back to top ↑</a></span></footer>
    </div>
  );
}
