import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Cloud,
  Database,
  Globe2,
  LockKeyhole,
  Mail,
  Menu,
  Phone,
  Play,
  Radar,
  Rocket,
  ShieldCheck,
  Sparkles,
  Terminal,
  Workflow,
  X,
} from "lucide-react";
const MARKETPLACES = {
  azure: {
    name: "Azure",
    url: "https://azuremarketplace.microsoft.com/en-us/marketplace/apps?search=iVedha",
  },
  aws: {
    name: "AWS",
    url: "https://aws.amazon.com/marketplace/search/results?searchTerms=iVedha",
  },
};
const nav = [
  { label: "Platform", path: "/solutions" },
  { label: "How it works", path: "/#how-it-works" },
  { label: "AI-Ops", path: "/ai-ops" },
  { label: "About", path: "/about" },
];
function InternalLink({ to, children, className = "", onClick }) {
  return (
    <a href={`#${to}`} className={className} onClick={onClick}>
      {children}
    </a>
  );
}
function MarketplaceLink({ provider = "azure", children, className }) {
  const marketplace = MARKETPLACES[provider];
  return (
    <a
      href={marketplace.url}
      target="_blank"
      rel="noreferrer"
      className={
        className ||
        (provider === "azure" ? "button button-primary" : "button button-aws")
      }
    >
      {children || `Try on ${marketplace.name} Marketplace`}
      <ArrowUpRight size={18} />
    </a>
  );
}
function MarketplaceActions({ compact = false }) {
  return (
    <div
      className={
        compact ? "marketplace-actions compact" : "marketplace-actions"
      }
    >
      <MarketplaceLink>Try on Azure</MarketplaceLink>
      <MarketplaceLink provider="aws">Try on AWS</MarketplaceLink>
    </div>
  );
}
function Logo() {
  return (
    <InternalLink to="/" className="logo">
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <circle
          cx="17"
          cy="17"
          r="12"
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          strokeDasharray="57 19"
          strokeLinecap="round"
          transform="rotate(-42 17 17)"
        />
      </svg>
      <span>opsygen</span>
    </InternalLink>
  );
}
function Header({ route }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [route]);
  useEffect(() => {
    const close = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Logo />
        <nav className="desktop-nav" aria-label="Primary navigation">
          {nav.map((item) => (
            <InternalLink
              key={item.path}
              to={item.path}
              className={route === item.path ? "nav-link active" : "nav-link"}
            >
              {item.label}
            </InternalLink>
          ))}
        </nav>
        <div className="header-actions">
          <InternalLink to="/contact" className="contact-link">
            Talk to us
          </InternalLink>
          <MarketplaceLink className="button button-primary button-small">
            Azure
          </MarketplaceLink>
          <MarketplaceLink
            provider="aws"
            className="button button-aws button-small"
          >
            AWS
          </MarketplaceLink>
        </div>
        <button
          className="menu-button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav className="mobile-nav">
          {nav.map((item) => (
            <InternalLink key={item.path} to={item.path}>
              {item.label}
              <ArrowRight size={16} />
            </InternalLink>
          ))}
          <InternalLink to="/contact">
            Talk to us
            <ArrowRight size={16} />
          </InternalLink>
          <MarketplaceActions />
        </nav>
      )}
    </header>
  );
}
function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo />
          <p>
            Enterprise platforms, deployed through your cloud marketplace and
            built for ongoing operations.
          </p>
          <span className="concept-label">AZURE + AWS MARKETPLACES</span>
        </div>
        <div>
          <h3>Product</h3>
          <InternalLink to="/solutions">Platform capabilities</InternalLink>
          <InternalLink to="/#how-it-works">How it works</InternalLink>
          <InternalLink to="/ai-ops">AI-Ops vision</InternalLink>
          <a href={MARKETPLACES.azure.url} target="_blank" rel="noreferrer">
            Azure Marketplace <ArrowUpRight size={12} />
          </a>
          <a href={MARKETPLACES.aws.url} target="_blank" rel="noreferrer">
            AWS Marketplace <ArrowUpRight size={12} />
          </a>
        </div>
        <div>
          <h3>Company</h3>
          <InternalLink to="/about">About Opsygen</InternalLink>
          <InternalLink to="/contact">Contact</InternalLink>
          <a href="mailto:info@opsygen.io">info@opsygen.io</a>
          <a href="tel:+16475475838">+1 (647) 547-5838</a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 Opsygen Ltd.</span>
        <span>Toronto, Ontario, Canada</span>
      </div>
    </footer>
  );
}
function DeployConsole() {
  const [mode, setMode] = useState("deploy");
  const [provider, setProvider] = useState("azure");
  return (
    <div className="deploy-console">
      <div className="console-glow" />
      <div className="deploy-window">
        <div className="window-top">
          <div className="window-dots">
            <i />
            <i />
            <i />
          </div>
          <span>opsygen / platform-control</span>
          <div className="secure-label">
            <LockKeyhole size={12} /> SECURE
          </div>
        </div>
        <div className="deploy-tabs">
          <button
            className={mode === "deploy" ? "active" : ""}
            onClick={() => setMode("deploy")}
          >
            <Rocket size={14} />
            Deploy
          </button>
          <button
            className={mode === "operate" ? "active" : ""}
            onClick={() => setMode("operate")}
          >
            <Activity size={14} />
            Operate
          </button>
          <div className="cloud-switch" aria-label="Cloud provider">
            <button
              className={provider === "azure" ? "selected" : ""}
              onClick={() => setProvider("azure")}
            >
              Azure
            </button>
            <button
              className={provider === "aws" ? "selected" : ""}
              onClick={() => setProvider("aws")}
            >
              AWS
            </button>
          </div>
        </div>
        {mode === "deploy" ? (
          <div className="deploy-view">
            <div className="deployment-head">
              <div>
                <span className="mini-label">MANAGED PLATFORM</span>
                <h3>Enterprise Observability</h3>
              </div>
              <span className="ready-badge">
                <span />
                READY TO DEPLOY
              </span>
            </div>
            <div className="deployment-meta">
              <div>
                <Cloud />
                <span>
                  Destination
                  <strong>
                    {provider === "azure"
                      ? "Microsoft Azure"
                      : "Amazon Web Services"}
                  </strong>
                </span>
              </div>
              <div>
                <Globe2 />
                <span>
                  Delivery
                  <strong>
                    {provider === "azure" ? "Azure" : "AWS"} Marketplace
                  </strong>
                </span>
              </div>
              <div>
                <ShieldCheck />
                <span>
                  Operations<strong>Managed lifecycle</strong>
                </span>
              </div>
            </div>
            <div className="deploy-track">
              <div className="track-line">
                <span />
              </div>
              <div className="track-step complete">
                <Check />
                <span>Subscribe</span>
              </div>
              <div className="track-step complete">
                <Check />
                <span>Configure</span>
              </div>
              <div className="track-step current">
                <Play />
                <span>Deploy</span>
              </div>
              <div className="track-step">
                <Circle />
                <span>Operate</span>
              </div>
            </div>
            <div className="terminal">
              <div>
                <span>$</span> opsygen deploy --cloud {provider}
              </div>
              <p>
                <CheckCircle2 /> Marketplace subscription connected
              </p>
              <p>
                <CheckCircle2 /> Platform baseline validated
              </p>
              <p className="terminal-active">
                <span>→</span> Ready for your environment
              </p>
            </div>
          </div>
        ) : (
          <div className="operate-view">
            <div className="health-head">
              <div>
                <span className="mini-label">PLATFORM HEALTH</span>
                <h3>Everything under control.</h3>
              </div>
              <span className="healthy">
                <span />
                HEALTHY
              </span>
            </div>
            <div className="health-metrics">
              <div>
                <span>Availability</span>
                <strong>99.98%</strong>
                <small>Current service window</small>
              </div>
              <div>
                <span>Active services</span>
                <strong>24</strong>
                <small>Across 3 environments</small>
              </div>
              <div>
                <span>Approved actions</span>
                <strong>18</strong>
                <small>Audited workflows</small>
              </div>
            </div>
            <div className="live-events">
              <div>
                <CheckCircle2 />
                <span>Configuration baseline verified</span>
                <small>just now</small>
              </div>
              <div>
                <Workflow />
                <span>Lifecycle workflow completed</span>
                <small>18m ago</small>
              </div>
              <div>
                <Radar />
                <span>Service context synchronized</span>
                <small>31m ago</small>
              </div>
            </div>
          </div>
        )}
        <div className="window-footer">
          <span>
            <span className="pulse-dot" /> OPSYGEN CONTROL PLANE
          </span>
          <span>Deploy · Integrate · Operate · Evolve</span>
        </div>
      </div>
    </div>
  );
}
function Home() {
  return (
    <>
      <section className="product-hero">
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />
        <div className="container hero-center">
          <div className="marketplace-pill">
            <Cloud size={14} />
            <span>AVAILABLE THROUGH AZURE AND AWS MARKETPLACES</span>
            <ArrowUpRight size={13} />
          </div>
          <h1>
            Platform engineering.
            <br />
            <span>Focused on operations.</span>
          </h1>
          <p>
            Get a managed platform into your Azure or AWS environment. Opsygen
            brings deployment, integration, observability, and ongoing
            operations together.
          </p>
          <div className="hero-actions">
            <MarketplaceActions />
            <InternalLink to="/#how-it-works" className="button button-ghost">
              <Play size={16} />
              See how it works
            </InternalLink>
          </div>
          <span className="hero-microcopy">
            Use your existing cloud relationship. Start with your requirements.
          </span>
        </div>
        <div className="container console-container">
          <DeployConsole />
        </div>
      </section>
      <div className="value-rail">
        <div className="container">
          <span>MARKETPLACE DELIVERY</span>
          <i />
          <span>REPEATABLE DEPLOYMENT</span>
          <i />
          <span>MANAGED OPERATIONS</span>
          <i />
          <span>HUMAN OVERSIGHT</span>
        </div>
      </div>
      <HowItWorks />
      <PlatformFeatures />
      <section className="section try-section">
        <div className="container try-grid">
          <div>
            <span className="section-kicker">
              YOUR CLOUD. YOUR ENVIRONMENT.
            </span>
            <h2>
              From subscription
              <br />
              to operations.
            </h2>
            <p>
              Start through Azure or AWS Marketplace. Opsygen helps connect the
              platform to your systems, establish operational controls, and
              support its lifecycle.
            </p>
            <MarketplaceActions />
          </div>
          <div className="subscription-card">
            <div className="subscription-top">
              <Cloud />
              <div>
                <span>Azure + AWS Marketplaces</span>
                <strong>Opsygen Managed Platform</strong>
              </div>
              <CheckCircle2 />
            </div>
            <div className="subscription-line" />
            <div className="subscription-row">
              <span>Deployment model</span>
              <b>Managed application</b>
            </div>
            <div className="subscription-row">
              <span>Your environment</span>
              <b>Your cloud subscription</b>
            </div>
            <div className="subscription-row">
              <span>Lifecycle support</span>
              <b>Deploy → Operate</b>
            </div>
            <div className="subscription-note">
              <ShieldCheck />
              <span>
                Configured around your security and operational requirements.
              </span>
            </div>
          </div>
        </div>
      </section>
      <Faq />
      <FinalCta />
    </>
  );
}
function HowItWorks() {
  const [active, setActive] = useState(0);
  const steps = [
    {
      tab: "Subscribe",
      title: "Start in your cloud marketplace.",
      text: "Choose Azure or AWS, find the Opsygen offering, and review the deployment model within your existing cloud ecosystem.",
      icon: Cloud,
    },
    {
      tab: "Configure",
      title: "Fit the platform to your environment.",
      text: "Define your target environment, integration requirements, security considerations, and operational responsibilities.",
      icon: Terminal,
    },
    {
      tab: "Operate",
      title: "Move forward with a managed foundation.",
      text: "Use repeatable deployment, operational visibility, approved workflows, and lifecycle support from day one.",
      icon: Activity,
    },
  ];
  const CurrentIcon = steps[active].icon;
  return (
    <section className="section how-section" id="how-it-works">
      <div className="container">
        <div className="center-head">
          <span className="section-kicker">HOW IT WORKS</span>
          <h2>
            Marketplace to managed.
            <br />
            Without the operational gap.
          </h2>
        </div>
        <div className="how-tabs" role="tablist">
          {steps.map((s, i) => (
            <button
              key={s.tab}
              role="tab"
              aria-selected={active === i}
              className={active === i ? "active" : ""}
              onClick={() => setActive(i)}
            >
              <span>0{i + 1}</span>
              {s.tab}
            </button>
          ))}
        </div>
        <div className="how-display">
          <div className="how-copy">
            <CurrentIcon />
            <span>STEP 0{active + 1}</span>
            <h3>{steps[active].title}</h3>
            <p>{steps[active].text}</p>
            {active === 0 ? (
              <MarketplaceActions compact />
            ) : (
              <InternalLink to="/contact" className="inline-link">
                Discuss your environment <ArrowRight size={16} />
              </InternalLink>
            )}
          </div>
          <div className="how-visual">
            {active === 0 ? (
              <div className="marketplace-ui">
                <div className="marketplace-nav">
                  <Cloud />
                  <span>Azure + AWS Marketplaces</span>
                </div>
                <div className="product-listing">
                  <div className="listing-logo">
                    <Logo />
                  </div>
                  <span>MANAGED PLATFORM</span>
                  <h4>Enterprise platform operations</h4>
                  <p>
                    Deployment, integration, and managed operations for your
                    cloud environment.
                  </p>
                  <div className="fake-button">
                    Get it now <ArrowRight size={14} />
                  </div>
                </div>
              </div>
            ) : active === 1 ? (
              <div className="config-ui">
                <div className="config-title">
                  <Terminal />
                  Deployment configuration
                </div>
                {[
                  ["Cloud provider", "Azure or AWS"],
                  ["Operating model", "Managed platform"],
                  ["Observability", "Enabled"],
                  ["Change control", "Approval required"],
                ].map(([a, b]) => (
                  <div className="config-row" key={a}>
                    <span>{a}</span>
                    <b>{b}</b>
                    <CheckCircle2 />
                  </div>
                ))}
              </div>
            ) : (
              <div className="ops-ui">
                <div className="ops-ring">
                  <Activity />
                  <strong>Operational</strong>
                  <span>Platform health</span>
                </div>
                <div className="ops-signals">
                  <span>
                    <i /> Observability connected
                  </span>
                  <span>
                    <i /> Automation governed
                  </span>
                  <span>
                    <i /> Lifecycle supported
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
function PlatformFeatures() {
  return (
    <section className="section feature-section">
      <div className="container">
        <div className="center-head">
          <span className="section-kicker">MORE THAN DEPLOYMENT</span>
          <h2>
            The platform is the beginning.
            <br />
            Operations are the product.
          </h2>
          <p>
            Everything needed to make the platform useful, visible, and
            manageable after it lands in your environment.
          </p>
        </div>
        <div className="bento-grid">
          <article className="bento-large">
            <div className="feature-title">
              <Activity />
              <h3>See what is happening.</h3>
            </div>
            <p>
              Bring logs, metrics, traces, configuration, and service context
              together.
            </p>
            <div className="signal-visual">
              <div className="signal-labels">
                <span>SERVICE SIGNALS</span>
                <b>LIVE</b>
              </div>
              <svg viewBox="0 0 600 150" preserveAspectRatio="none">
                <path d="M0 120 C40 100 60 112 100 80 S160 110 200 65 S270 40 310 70 S370 112 410 55 S490 38 530 62 S570 45 600 25" />
                <path
                  className="signal-fill"
                  d="M0 120 C40 100 60 112 100 80 S160 110 200 65 S270 40 310 70 S370 112 410 55 S490 38 530 62 S570 45 600 25 L600 150 L0 150Z"
                />
              </svg>
              <div className="signal-stats">
                <span>
                  <b>24</b> services
                </span>
                <span>
                  <b>4</b> signal sources
                </span>
                <span>
                  <b>1</b> operational view
                </span>
              </div>
            </div>
          </article>
          <article>
            <div className="feature-title">
              <Workflow />
              <h3>Make change repeatable.</h3>
            </div>
            <p>
              Standardize deployments and operational workflows with controlled
              execution.
            </p>
            <div className="workflow-visual">
              <span>
                <Check /> Assess
              </span>
              <i />
              <span>
                <Check /> Approve
              </span>
              <i />
              <span>
                <Play /> Execute
              </span>
            </div>
          </article>
          <article>
            <div className="feature-title">
              <ShieldCheck />
              <h3>Keep control built in.</h3>
            </div>
            <p>
              Define access, approvals, accountability, and auditability around
              every action.
            </p>
            <div className="control-visual">
              <LockKeyhole />
              <div>
                <strong>Human approval</strong>
                <span>Required for critical actions</span>
              </div>
              <CheckCircle2 />
            </div>
          </article>
          <article className="bento-wide">
            <div className="feature-title">
              <Sparkles />
              <h3>Add intelligence with context.</h3>
            </div>
            <p>
              Build toward AI assistance that understands services, recent
              changes, dependencies, and approved procedures.
            </p>
            <InternalLink to="/ai-ops" className="inline-link">
              Explore the AI-Ops vision <ArrowRight size={16} />
            </InternalLink>
            <div className="context-pills">
              <span>Telemetry</span>
              <span>Service ownership</span>
              <span>Configuration</span>
              <span>Runbooks</span>
              <span>Recent changes</span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
function Faq() {
  const faqs = [
    [
      "How do I start?",
      "Start with the Opsygen offering in Azure or AWS Marketplace. The marketplace provides the subscription and deployment entry point; Opsygen helps with platform requirements, integration, and operations.",
    ],
    [
      "Does the platform run in our cloud environment?",
      "The deployment model is designed around your Azure or AWS subscription and target environment. Specific architecture and responsibilities are confirmed during configuration.",
    ],
    [
      "What happens after deployment?",
      "Opsygen can support integration, observability, configuration, upgrades, operational procedures, and ongoing platform management within an agreed scope.",
    ],
    [
      "Can you work with our existing tools and processes?",
      "Yes. Integration and operating-model requirements are part of establishing the platform foundation.",
    ],
    [
      "Is AI fully autonomous?",
      "No. Opsygen’s AI-Ops direction emphasizes evidence, defined permissions, human approval where required, and an audit trail.",
    ],
  ];
  return (
    <section className="section faq-section">
      <div className="container faq-grid">
        <div>
          <span className="section-kicker">QUESTIONS BEFORE YOU DEPLOY</span>
          <h2>Know what happens next.</h2>
          <p>Need to discuss a specific environment?</p>
          <InternalLink to="/contact" className="inline-link">
            Talk to our team <ArrowRight size={16} />
          </InternalLink>
        </div>
        <div className="faq-list">
          {faqs.map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>
                {q}
                <ChevronDown />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
function Solutions() {
  return (
    <>
      <section className="sub-hero">
        <div className="container">
          <span className="section-kicker">PLATFORM CAPABILITIES</span>
          <h1>
            One platform journey.
            <br />
            <span>Every operational layer.</span>
          </h1>
          <p>
            Choose the capability you need. Start through the marketplace, then
            shape deployment and operations around your environment.
          </p>
          <MarketplaceActions />
        </div>
      </section>
      <section className="section">
        <div className="container product-grid">
          {[
            [
              Activity,
              "Observability Foundation",
              "Operational insight across logs, metrics, traces, service health, and capacity.",
              "Explore observability",
            ],
            [
              Workflow,
              "Automation & Orchestration",
              "Repeatable deployment and operational workflows across applications and infrastructure.",
              "Explore automation",
            ],
            [
              Database,
              "Enterprise Data & Search",
              "Foundations for collecting, processing, searching, and discovering enterprise information.",
              "Explore data & search",
            ],
            [
              Sparkles,
              "AI-Assisted Operations",
              "Evidence-led investigation and controlled action grounded in operational context.",
              "Explore AI assistance",
            ],
          ].map(([Icon, title, text]) => {
            const I = Icon;
            return (
              <article key={title}>
                <I />
                <span>MANAGED CAPABILITY</span>
                <h2>{title}</h2>
                <p>{text}</p>
                <MarketplaceActions compact />
              </article>
            );
          })}
        </div>
      </section>
      <FinalCta />
    </>
  );
}
function AIOps() {
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!running) return;
    if (step >= 3) {
      setRunning(false);
      return;
    }
    const t = setTimeout(() => setStep(step + 1), 900);
    return () => clearTimeout(t);
  }, [running, step]);
  const run = () => {
    setStep(0);
    setRunning(true);
  };
  return (
    <>
      <section className="sub-hero ai-hero">
        <div className="container">
          <span className="section-kicker">AI-OPS VISION</span>
          <h1>
            AI that knows
            <br />
            <span>what it is acting on.</span>
          </h1>
          <p>
            Operational assistance grounded in telemetry, configuration, service
            relationships, recent changes, and approved procedures.
          </p>
          <InternalLink to="/contact" className="button button-primary">
            Discuss AI-Ops readiness <ArrowUpRight size={18} />
          </InternalLink>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="center-head">
            <span className="section-kicker">INTERACTIVE INVESTIGATION</span>
            <h2>From signal to controlled action.</h2>
            <p>Run an illustrative operational workflow.</p>
            <button
              className="button button-primary"
              onClick={run}
              disabled={running}
            >
              <Play size={16} />
              {running ? "Investigation running…" : "Run investigation"}
            </button>
          </div>
          <div className="investigation">
            {[
              [Radar, "Correlate evidence", "Telemetry, changes, dependencies"],
              [Sparkles, "Recommend next step", "Supporting context attached"],
              [ShieldCheck, "Request approval", "Operator remains accountable"],
              [Workflow, "Execute approved workflow", "Audited and reviewable"],
            ].map(([Icon, t, c], i) => {
              const I = Icon;
              return (
                <div
                  className={`investigation-step ${i < step || (!running && step === 3) ? "done" : ""} ${running && i === step ? "running" : ""}`}
                  key={t}
                >
                  <div className="investigation-icon">
                    <I />
                  </div>
                  <span>0{i + 1}</span>
                  <h3>{t}</h3>
                  <p>{c}</p>
                  <b>
                    {i < step || (!running && step === 3)
                      ? "COMPLETE"
                      : running && i === step
                        ? "IN PROGRESS"
                        : "WAITING"}
                  </b>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <section className="section principle-band">
        <div className="container">
          <ShieldCheck />
          <h2>
            Autonomy should be earned,
            <br />
            not assumed.
          </h2>
          <p>
            The level of automation should reflect the impact of an action and
            the confidence in the evidence behind it.
          </p>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
function About() {
  return (
    <>
      <section className="sub-hero">
        <div className="container">
          <span className="section-kicker">ABOUT OPSYGEN</span>
          <h1>
            Built on engineering.
            <br />
            <span>Focused on operations.</span>
          </h1>
          <p>
            Opsygen Ltd. is a Canadian company helping organizations adopt,
            integrate, and operate the platforms behind their digital services.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container about-statement">
          <span>OUR MISSION</span>
          <h2>
            Make enterprise platforms easier to adopt—and easier to live with.
          </h2>
        </div>
      </section>
      <section className="section leaders-section">
        <div className="container">
          <div className="center-head">
            <span className="section-kicker">LEADERSHIP</span>
            <h2>Platform. Operations. Architecture.</h2>
          </div>
          <div className="leader-grid">
            {[
              ["KR", "Kumar Ratnam", "CEO & Co-Founder"],
              ["GG", "Gagandeep Singh Grewal", "CTO & Co-Founder"],
              [
                "VT",
                "Vladimir Tcherkacheninov",
                "Head of Architecture and AI Research",
              ],
            ].map(([i, n, r]) => (
              <article key={n}>
                <div>{i}</div>
                <h3>{n}</h3>
                <span>{r}</span>
              </article>
            ))}
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
function Contact() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    message: "",
  });
  const update = (k, v) => setForm({ ...form, [k]: v });
  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !/^\S+@\S+\.\S+$/.test(form.email) || !form.message) {
      setError("Add your name, a valid email, and your requirements.");
      return;
    }
    setError("");
    setReady(true);
  };
  const mailto = `mailto:info@opsygen.io?subject=${encodeURIComponent("Opsygen platform enquiry")}&body=${encodeURIComponent(`Name: ${form.name}
Email: ${form.email}
Company: ${form.company}

${form.message}`)}`;
  return (
    <section className="contact-page">
      <div className="container contact-grid">
        <div>
          <span className="section-kicker">TALK TO OPSYGEN</span>
          <h1>
            Your environment.
            <br />
            <span>Your next platform.</span>
          </h1>
          <p>
            Tell us what you want to deploy, integrate, or improve. We’ll help
            identify a practical next step.
          </p>
          <div className="contact-direct">
            <a href="mailto:info@opsygen.io">
              <Mail />
              info@opsygen.io
            </a>
            <a href="tel:+16475475838">
              <Phone />
              +1 (647) 547-5838
            </a>
          </div>
          <div className="marketplace-shortcut">
            <Cloud />
            <div>
              <strong>Ready to start instead?</strong>
              <span>Choose your cloud marketplace.</span>
            </div>
          </div>
          <MarketplaceActions compact />
        </div>
        <div className="contact-form">
          {ready ? (
            <div className="success">
              <CheckCircle2 />
              <h2>Your enquiry is ready.</h2>
              <p>
                Open the email draft to send your enquiry to Opsygen.
                No form data is stored.
              </p>
              <a className="button button-primary" href={mailto}>
                Open email draft <ArrowUpRight size={17} />
              </a>
              <button onClick={() => setReady(false)} className="text-button">
                Edit details
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <h2>Start with your requirements.</h2>
              <label>
                Name
                <input
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Your name"
                />
              </label>
              <label>
                Work email
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="you@company.com"
                />
              </label>
              <label>
                Company
                <input
                  value={form.company}
                  onChange={(e) => update("company", e.target.value)}
                  placeholder="Organization"
                />
              </label>
              <label>
                What would you like to achieve?
                <textarea
                  rows={5}
                  value={form.message}
                  onChange={(e) => update("message", e.target.value)}
                  placeholder="Current environment, cloud provider, platform goals…"
                />
              </label>
              {error && (
                <p role="alert" className="form-error">
                  {error}
                </p>
              )}
              <button className="button button-primary" type="submit">
                Prepare enquiry <ArrowRight size={17} />
              </button>
              <small>Opens an email draft. No form data is stored.</small>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
function FinalCta() {
  return (
    <section className="section final-section">
      <div className="container final-card">
        <div className="final-glow" />
        <Rocket />
        <h2>
          Your next platform
          <br />
          starts in the marketplace.
        </h2>
        <p>
          Deploy through Azure or AWS. Build around your environment. Operate
          with Opsygen.
        </p>
        <MarketplaceActions />
        <span>
          No separate procurement portal. Start within your cloud ecosystem.
        </span>
      </div>
    </section>
  );
}
const routeFromHash = () => {
  const h = window.location.hash.replace(/^#/, "");
  const path = h.split("?")[0];
  const clean = path === "/how-it-works" ? "/" : path;
  return ["/", "/solutions", "/ai-ops", "/about", "/contact"].includes(clean)
    ? clean
    : "/";
};
function App() {
  const [route, setRoute] = useState(routeFromHash);
  useEffect(() => {
    const change = () => {
      const hash = window.location.hash;
      setRoute(routeFromHash());
      if (hash.includes("how-it-works"))
        setTimeout(
          () => document.getElementById("how-it-works")?.scrollIntoView(),
          50,
        );
      else window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title = `${route === "/" ? "Platform engineering. Focused on operations." : route === "/solutions" ? "Platform Capabilities" : route === "/ai-ops" ? "AI-Ops Vision" : route === "/about" ? "About" : "Contact"} | Opsygen`;
  }, [route]);
  return (
    <div>
      <Header route={route} />
      <main>
        {route === "/" ? (
          <Home />
        ) : route === "/solutions" ? (
          <Solutions />
        ) : route === "/ai-ops" ? (
          <AIOps />
        ) : route === "/about" ? (
          <About />
        ) : (
          <Contact />
        )}
      </main>
      <Footer />
    </div>
  );
}
export { App as default };
