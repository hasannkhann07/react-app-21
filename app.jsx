import { useState, useEffect, useRef, useCallback } from "react";

// ── Utility ──────────────────────────────────────────────────────────────────
function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setInView(true); },
      { threshold, rootMargin: "0px 0px -50px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function useCounter(target, decimal = false, suffix = "", active = false) {
  const [val, setVal] = useState("0");
  useEffect(() => {
    if (!active) return;
    const duration = 2000;
    const start = performance.now();
    const t = parseFloat(target);
    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = eased * t;
      setVal((decimal ? cur.toFixed(1) : Math.floor(cur)) + suffix);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, [active, target, decimal, suffix]);
  return val;
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ msg, visible }) {
  return (
    <div
      className="fixed bottom-8 right-8 z-[101] flex items-center gap-3 px-6 py-4 rounded-xl transition-all duration-500"
      style={{
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.1)",
        transform: visible ? "translateY(0)" : "translateY(80px)",
        opacity: visible ? 1 : 0,
        pointerEvents: "none",
      }}
    >
      <span className="text-green-400 text-xl">✓</span>
      <span className="text-sm font-medium text-white">{msg}</span>
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function Modal({ open, onClose, onToast }) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);
  useEffect(() => {
    const fn = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);

  function handleSignup(e) {
    e.preventDefault();
    onClose();
    setTimeout(() => onToast("Account created! Welcome to Nexus 🚀"), 400);
    e.target.reset();
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 transition-opacity duration-300"
      style={{ opacity: open ? 1 : 0, pointerEvents: open ? "auto" : "none" }}
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="relative rounded-3xl p-8 max-w-md w-full transition-transform duration-300"
        style={{
          background: "rgba(255,255,255,0.05)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.1)",
          transform: open ? "scale(1)" : "scale(0.95)",
        }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-white transition-colors"
          style={{ background: "rgba(255,255,255,0.05)" }}
        >
          ✕
        </button>
        <div className="text-center mb-6">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4"
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}
          >
            🚀
          </div>
          <h3 className="text-2xl font-black text-white">Start Your Journey</h3>
          <p className="text-sm text-gray-400 mt-2">14-day free trial. No credit card needed.</p>
        </div>
        <form className="space-y-4" onSubmit={handleSignup}>
          {["Full Name", "Email Address", "Create Password"].map((ph, i) => (
            <input
              key={i}
              type={i === 2 ? "password" : i === 1 ? "email" : "text"}
              placeholder={ph}
              required
              className="w-full px-4 py-3 rounded-xl text-white text-sm"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                outline: "none",
              }}
            />
          ))}
          <button
            type="submit"
            className="w-full py-4 rounded-xl font-semibold text-white text-sm"
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}
          >
            Create Free Account
          </button>
        </form>
        <p className="text-xs text-gray-500 text-center mt-4">
          By signing up, you agree to our Terms & Privacy Policy.
        </p>
      </div>
    </div>
  );
}

// ── Reveal wrapper ────────────────────────────────────────────────────────────
function Reveal({ children, direction = "up", delay = 0, className = "" }) {
  const [ref, inView] = useInView(0.1);
  const transforms = {
    up: ["translateY(40px)", "translateY(0)"],
    left: ["translateX(-40px)", "translateX(0)"],
    right: ["translateX(40px)", "translateX(0)"],
    scale: ["scale(0.8)", "scale(1)"],
  };
  const [from, to] = transforms[direction] ?? transforms.up;
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? to : from,
        transition: `opacity 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}s, transform 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

// ── Stat counter card ─────────────────────────────────────────────────────────
function StatCounter({ target, decimal, suffix, label, from, to }) {
  const [ref, inView] = useInView(0.5);
  const val = useCounter(target, decimal, suffix, inView);
  return (
    <div ref={ref} className="text-center">
      <p
        className="text-4xl sm:text-5xl font-black bg-clip-text text-transparent"
        style={{ backgroundImage: `linear-gradient(90deg,${from},${to})` }}
      >
        {val}
      </p>
      <p className="text-gray-400 mt-2 text-sm">{label}</p>
    </div>
  );
}

// ── Navbar ────────────────────────────────────────────────────────────────────
function Navbar({ onGetStarted }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const links = ["features", "pricing", "testimonials", "faq", "contact"];

  function scrollTo(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setMobileOpen(false);
  }

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={scrolled ? { background: "rgba(255,255,255,0.05)", backdropFilter: "blur(12px)", border: "0 0 1px 0 solid rgba(255,255,255,0.1)" } : {}}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <a href="#" className="flex items-center gap-2 group">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-lg group-hover:scale-110 transition-transform text-white"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}
            >
              N
            </div>
            <span
              className="text-xl font-bold bg-clip-text text-transparent"
              style={{ backgroundImage: "linear-gradient(90deg,#fff,#a5b4fc)" }}
            >
              Nexus
            </span>
          </a>
          <div className="hidden md:flex items-center gap-8">
            {links.map((l) => (
              <button
                key={l}
                onClick={() => scrollTo(l)}
                className="text-sm text-gray-300 hover:text-white transition-colors capitalize"
              >
                {l === "testimonials" ? "Reviews" : l === "faq" ? "FAQ" : l.charAt(0).toUpperCase() + l.slice(1)}
              </button>
            ))}
          </div>
          <div className="hidden md:flex items-center gap-3">
            <button
              className="px-5 py-2 rounded-xl text-sm font-medium text-white transition-all"
              style={{ border: "2px solid rgba(99,102,241,0.5)" }}
            >
              Log In
            </button>
            <button
              onClick={onGetStarted}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white transition-all"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}
            >
              Get Started
            </button>
          </div>
          <button
            className="md:hidden p-2 flex flex-col gap-1.5"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="block w-6 h-0.5 bg-white transition-all duration-300"
                style={{
                  transform:
                    mobileOpen && i === 0
                      ? "rotate(45deg) translate(4px,4px)"
                      : mobileOpen && i === 2
                      ? "rotate(-45deg) translate(4px,-4px)"
                      : "none",
                  opacity: mobileOpen && i === 1 ? 0 : 1,
                }}
              />
            ))}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div
          className="md:hidden px-4 py-6 space-y-4"
          style={{
            background: "rgba(255,255,255,0.05)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          {links.map((l) => (
            <button
              key={l}
              onClick={() => scrollTo(l)}
              className="block text-gray-300 hover:text-white transition-colors capitalize w-full text-left"
            >
              {l === "testimonials" ? "Reviews" : l === "faq" ? "FAQ" : l.charAt(0).toUpperCase() + l.slice(1)}
            </button>
          ))}
          <div className="flex gap-3 pt-4">
            <button
              className="px-5 py-2 rounded-xl text-sm font-medium text-white flex-1"
              style={{ border: "2px solid rgba(99,102,241,0.5)" }}
            >
              Log In
            </button>
            <button
              onClick={onGetStarted}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white flex-1"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

// ── Hero ──────────────────────────────────────────────────────────────────────
function Hero({ onGetStarted, onToast }) {
  const cardRef = useRef(null);

  function tiltCard(e) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rx = (e.clientY - rect.top - rect.height / 2) / 15;
    const ry = (rect.width / 2 - (e.clientX - rect.left)) / 15;
    el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.02,1.02,1.02)`;
  }
  function resetCard() {
    if (cardRef.current) cardRef.current.style.transform = "perspective(1000px) rotateX(0) rotateY(0) scale3d(1,1,1)";
  }

  // hero card counters are always active (on load)
  const u = useCounter(12847, false, "", true);
  const up = useCounter(98.7, true, "", true);
  const dep = useCounter(3420, false, "", true);
  const int = useCounter(156, false, "", true);

  return (
    <section
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{
        background: "linear-gradient(-45deg,#0f172a,#1e1b4b,#312e81,#0f172a)",
        backgroundSize: "400% 400%",
        animation: "gradientShift 15s ease infinite",
      }}
    >
      <style>{`
        @keyframes gradientShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
        @keyframes floatAnim{0%,100%{transform:translateY(0)}50%{transform:translateY(-20px)}}
        @keyframes drawLine{to{stroke-dashoffset:0}}
        @keyframes spinSlow{from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(360deg)}}
        @keyframes spinSlowRev{from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(-360deg)}}
        @keyframes blobAnim{0%,100%{border-radius:60% 40% 30% 70%/60% 30% 70% 40%}50%{border-radius:30% 60% 70% 40%/50% 60% 30% 60%}}
        @keyframes pulseGlow{0%,100%{box-shadow:0 0 20px rgba(99,102,241,0.3)}50%{box-shadow:0 0 40px rgba(99,102,241,0.6)}}
        @keyframes bounceY{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(-8px)}}
        .float{animation:floatAnim 6s ease-in-out infinite}
        .float-delay{animation:floatAnim 6s ease-in-out 2s infinite}
        .chart-line{stroke-dasharray:400;stroke-dashoffset:400;animation:drawLine 2s 1s ease forwards}
      `}</style>
      {/* blobs */}
      <div className="absolute top-20 left-10 w-72 h-72 rounded-full blur-3xl" style={{ background: "rgba(99,102,241,0.2)", animation: "blobAnim 8s ease-in-out infinite" }} />
      <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full blur-3xl" style={{ background: "rgba(139,92,246,0.2)", animation: "blobAnim 8s ease-in-out 4s infinite" }} />
      {/* rings */}
      <div className="absolute" style={{ top: "50%", left: "50%", width: 600, height: 600, border: "1px solid rgba(99,102,241,0.1)", borderRadius: "50%", animation: "spinSlow 20s linear infinite" }} />
      <div className="absolute" style={{ top: "50%", left: "50%", width: 400, height: 400, border: "1px solid rgba(139,92,246,0.1)", borderRadius: "50%", animation: "spinSlowRev 15s linear infinite" }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 relative z-10 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className="text-center lg:text-left">
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-gray-300">New: AI-powered workflows just launched</span>
              <span className="text-indigo-400">→</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black leading-tight mb-6 text-white">
              Build the{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: "linear-gradient(90deg,#818cf8,#a78bfa,#f472b6)" }}
              >
                Future
              </span>
              <br />Faster Than Ever
            </h1>
            <p className="text-lg sm:text-xl text-gray-400 max-w-lg mx-auto lg:mx-0 mb-8 leading-relaxed">
              Nexus empowers teams to ship products 10x faster with intelligent automation, seamless collaboration, and cutting-edge tools.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button
                onClick={onGetStarted}
                className="px-8 py-4 rounded-2xl text-base font-semibold text-white"
                style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", animation: "pulseGlow 3s ease-in-out infinite" }}
              >
                Start Free Trial →
              </button>
              <button
                onClick={() => onToast("Demo video coming soon! Stay tuned.")}
                className="px-8 py-4 rounded-2xl text-base font-medium text-white flex items-center justify-center gap-2 transition-all"
                style={{ border: "2px solid rgba(99,102,241,0.5)" }}
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><polygon points="5,3 19,10 5,17" /></svg>
                Watch Demo
              </button>
            </div>
            <div className="flex items-center gap-6 mt-8 justify-center lg:justify-start">
              <div className="flex -space-x-3">
                {[["JD", "from-pink-400 to-red-400"], ["AK", "from-blue-400 to-cyan-400"], ["SR", "from-green-400 to-emerald-400"], ["+5k", "from-purple-400 to-indigo-400"]].map(([label, g], i) => (
                  <div key={i} className={`w-10 h-10 rounded-full bg-gradient-to-br ${g} border-2 border-slate-950 flex items-center justify-center text-xs font-bold text-white`}>{label}</div>
                ))}
              </div>
              <div>
                <div className="flex text-yellow-400 text-sm">★★★★★</div>
                <p className="text-xs text-gray-400">Loved by 5,000+ teams</p>
              </div>
            </div>
          </div>
          {/* Hero card */}
          <div className="relative flex justify-center">
            <div
              ref={cardRef}
              className="relative w-full max-w-md rounded-3xl p-6 cursor-pointer"
              style={{
                background: "rgba(255,255,255,0.05)",
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.1)",
                transition: "transform 0.3s ease",
              }}
              onMouseMove={tiltCard}
              onMouseLeave={resetCard}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <span className="text-xs text-gray-500 ml-auto">dashboard.nexus.io</span>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Analytics</h3>
                  <span className="text-xs text-green-400 bg-green-400/10 px-3 py-1 rounded-full">Live</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    [u, "Active Users", "#818cf8"],
                    [up, "Uptime %", "#a78bfa"],
                    [dep, "Deployments", "#f472b6"],
                    [int, "Integrations", "#22d3ee"],
                  ].map(([val, label, color], i) => (
                    <div
                      key={i}
                      className="rounded-xl p-4 text-center"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
                    >
                      <p className="text-2xl font-black" style={{ color }}>{val}</p>
                      <p className="text-xs text-gray-400 mt-1">{label}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-white">Revenue</span>
                    <span className="text-xs text-green-400">+24.5% ↑</span>
                  </div>
                  <svg viewBox="0 0 300 80" className="w-full">
                    <defs>
                      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path d="M0,60 Q30,55 60,50 T120,35 T180,40 T240,20 T300,15 L300,80 L0,80 Z" fill="url(#chartGrad)" />
                    <path className="chart-line" d="M0,60 Q30,55 60,50 T120,35 T180,40 T240,20 T300,15" fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
              <div className="float absolute -top-4 -right-4 rounded-2xl px-4 py-2" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                <span className="text-sm">🚀 Ship Fast</span>
              </div>
              <div className="float-delay absolute -bottom-4 -left-4 rounded-2xl px-4 py-2" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                <span className="text-sm">⚡ 99.9% Up</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-8 left-1/2 flex flex-col items-center gap-2" style={{ animation: "bounceY 2s ease-in-out infinite", transform: "translateX(-50%)" }}>
        <span className="text-xs text-gray-500">Scroll Down</span>
        <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>
  );
}

// ── Marquee ───────────────────────────────────────────────────────────────────
const BRANDS = ["Google", "Microsoft", "Spotify", "Airbnb", "Stripe", "Slack", "Notion", "Figma"];
function Marquee() {
  return (
    <section className="py-12 border-y overflow-hidden relative z-10" style={{ borderColor: "rgba(255,255,255,0.05)", background: "rgba(15,23,42,0.5)" }}>
      <style>{`@keyframes marquee{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}`}</style>
      <p className="text-center text-xs text-gray-500 mb-8 tracking-widest uppercase">Trusted by industry leaders</p>
      <div className="overflow-hidden">
        <div className="flex" style={{ animation: "marquee 30s linear infinite" }}>
          {[...BRANDS, ...BRANDS].map((b, i) => (
            <span key={i} className="text-2xl font-bold text-gray-600 whitespace-nowrap mx-8 hover:text-indigo-400 transition-colors cursor-pointer">{b}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Features ──────────────────────────────────────────────────────────────────
const FEATURES = [
  { emoji: "⚡", title: "Lightning Fast", desc: "Built on edge infrastructure for sub-millisecond response times. Your apps load instantly, everywhere.", color: "rgba(99,102,241,0.2)" },
  { emoji: "🔒", title: "Enterprise Security", desc: "SOC 2 compliant with end-to-end encryption. Your data is protected with military-grade security.", color: "rgba(139,92,246,0.2)" },
  { emoji: "🤖", title: "AI-Powered", desc: "Smart suggestions and automated workflows powered by state-of-the-art machine learning models.", color: "rgba(244,114,182,0.2)" },
  { emoji: "🔗", title: "150+ Integrations", desc: "Connect with your favorite tools seamlessly. From GitHub to Slack, we integrate with everything.", color: "rgba(34,211,238,0.2)" },
  { emoji: "📊", title: "Real-time Analytics", desc: "Deep insights into your metrics with beautiful dashboards. Make data-driven decisions effortlessly.", color: "rgba(34,197,94,0.2)" },
  { emoji: "👥", title: "Team Collaboration", desc: "Real-time multiplayer editing, comments, and shared workspaces. Build together, ship together.", color: "rgba(234,179,8,0.2)" },
];
function Features() {
  return (
    <section id="features" className="py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center mb-16">
          <span className="text-indigo-400 text-sm font-semibold tracking-widest uppercase">Features</span>
          <h2 className="text-3xl sm:text-5xl font-black mt-3 mb-4 text-white">
            Everything You Need to{" "}
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg,#818cf8,#a78bfa)" }}>Scale</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">Powerful tools designed to streamline your workflow, boost productivity, and help your team deliver exceptional results.</p>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <Reveal key={i} delay={0.1 * (i + 1)}>
              <div
                className="rounded-2xl p-6 transition-all duration-300 hover:-translate-y-2 cursor-default"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-2xl" style={{ background: f.color }}>{f.emoji}</div>
                <h3 className="text-lg font-bold mb-2 text-white">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Stats ─────────────────────────────────────────────────────────────────────
function Stats() {
  return (
    <section className="py-20 relative z-10" style={{ background: "linear-gradient(to bottom,#0f172a,rgba(30,27,75,0.2),#0f172a)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <StatCounter target="50" suffix="K+" label="Active Users" from="#818cf8" to="#a78bfa" />
            <StatCounter target="99.9" decimal suffix="%" label="Uptime SLA" from="#a78bfa" to="#f472b6" />
            <StatCounter target="150" suffix="+" label="Integrations" from="#f472b6" to="#f87171" />
            <StatCounter target="24" suffix="/7" label="Support" from="#22d3ee" to="#60a5fa" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ── Pricing ───────────────────────────────────────────────────────────────────
function Pricing({ onGetStarted }) {
  const [yearly, setYearly] = useState(false);
  const plans = [
    { name: "Starter", desc: "Perfect for individuals and small projects.", monthly: "$9", yearly: "$7", features: ["5 Projects", "10GB Storage", "Email Support"], missing: ["AI Features"], popular: false },
    { name: "Pro", desc: "Best for growing teams and businesses.", monthly: "$29", yearly: "$23", features: ["Unlimited Projects", "100GB Storage", "Priority Support", "AI Features"], missing: [], popular: true },
    { name: "Enterprise", desc: "For large organizations with custom needs.", monthly: null, yearly: null, features: ["Everything in Pro", "Unlimited Storage", "Dedicated Manager", "Custom SLA"], missing: [], popular: false },
  ];
  return (
    <section id="pricing" className="py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center mb-16">
          <span className="text-indigo-400 text-sm font-semibold tracking-widest uppercase">Pricing</span>
          <h2 className="text-3xl sm:text-5xl font-black mt-3 mb-4 text-white">
            Simple, Transparent{" "}
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg,#818cf8,#a78bfa)" }}>Pricing</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">No hidden fees. Choose the plan that works for your team.</p>
          <div className="flex items-center justify-center gap-4 mt-8">
            <span className="text-sm text-gray-400">Monthly</span>
            <div
              onClick={() => setYearly(!yearly)}
              className="relative cursor-pointer rounded-full transition-colors duration-300"
              style={{ width: 56, height: 28, background: yearly ? "#6366f1" : "#374151" }}
            >
              <div
                className="absolute top-0.5 w-6 h-6 bg-white rounded-full transition-transform duration-300"
                style={{ left: 2, transform: yearly ? "translateX(28px)" : "translateX(0)" }}
              />
            </div>
            <span className="text-sm text-gray-400">
              Yearly <span className="text-green-400 text-xs ml-1">Save 20%</span>
            </span>
          </div>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((p, i) => (
            <Reveal key={i} delay={0.1 * (i + 1)}>
              <div
                className={`relative rounded-2xl p-8 transition-all duration-300 hover:-translate-y-2 ${p.popular ? "scale-105" : ""}`}
                style={{
                  background: "rgba(255,255,255,0.05)",
                  backdropFilter: "blur(12px)",
                  border: p.popular ? "2px solid rgba(99,102,241,0.5)" : "1px solid rgba(255,255,255,0.1)",
                }}
              >
                {p.popular && (
                  <div
                    className="absolute -top-4 left-1/2 -translate-x-1/2 text-white text-xs font-bold px-4 py-1 rounded-full"
                    style={{ background: "linear-gradient(90deg,#6366f1,#8b5cf6)" }}
                  >
                    Most Popular
                  </div>
                )}
                <h3 className="text-lg font-bold mb-2 text-white">{p.name}</h3>
                <p className="text-gray-400 text-sm mb-6">{p.desc}</p>
                <div className="mb-6">
                  <span className="text-4xl font-black text-white">
                    {p.monthly ? (yearly ? p.yearly : p.monthly) : "Custom"}
                  </span>
                  {p.monthly && <span className="text-gray-400 text-sm">/month</span>}
                </div>
                <ul className="space-y-3 mb-8">
                  {p.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-gray-300">
                      <svg className="w-5 h-5 text-green-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      {f}
                    </li>
                  ))}
                  {p.missing.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-gray-500">
                      <svg className="w-5 h-5 text-gray-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={onGetStarted}
                  className="w-full py-3 rounded-xl font-semibold text-sm text-white"
                  style={p.popular ? { background: "linear-gradient(135deg,#6366f1,#8b5cf6)" } : { border: "2px solid rgba(99,102,241,0.5)" }}
                >
                  {p.name === "Enterprise" ? "Contact Sales" : p.popular ? "Start Free Trial" : "Get Started"}
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Testimonials ──────────────────────────────────────────────────────────────
const TESTIMONIALS = [
  { stars: 5, text: "Nexus has completely transformed our development workflow. We shipped our last product 3x faster than expected. The AI features are absolutely game-changing.", name: "Sarah Chen", role: "CTO, TechFlow", initials: "SC", gradient: "from-pink-400 to-red-400" },
  { stars: 5, text: "The best investment we've made this year. Our team collaboration has improved significantly and the analytics provide invaluable insights for decision-making.", name: "Marcus Johnson", role: "VP Engineering, ScaleUp", initials: "MJ", gradient: "from-blue-400 to-cyan-400" },
  { stars: 5, text: "I've tried dozens of tools and Nexus is by far the most intuitive. Setup took 5 minutes, and the support team is incredibly responsive. Highly recommended!", name: "Emily Park", role: "Founder, DevStudio", initials: "EP", gradient: "from-green-400 to-emerald-400" },
];
function Testimonials() {
  return (
    <section id="testimonials" className="py-24 relative z-10" style={{ background: "linear-gradient(to bottom,#0f172a,rgba(30,27,75,0.1),#0f172a)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center mb-16">
          <span className="text-indigo-400 text-sm font-semibold tracking-widest uppercase">Testimonials</span>
          <h2 className="text-3xl sm:text-5xl font-black mt-3 mb-4 text-white">
            What Our{" "}
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg,#818cf8,#a78bfa)" }}>Users</span>{" "}
            Say
          </h2>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={i} delay={0.1 * (i + 1)}>
              <div
                className="rounded-2xl p-6 transition-all duration-300 hover:-translate-y-2"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
              >
                <div className="text-yellow-400 mb-4">{"★".repeat(t.stars)}</div>
                <p className="text-gray-300 text-sm leading-relaxed mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.gradient} flex items-center justify-center font-bold text-sm text-white`}>{t.initials}</div>
                  <div>
                    <p className="font-semibold text-sm text-white">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.role}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── FAQ ───────────────────────────────────────────────────────────────────────
const FAQS = [
  { q: "How does the free trial work?", a: "Start with a 14-day free trial with full access to all Pro features. No credit card required. Cancel anytime. At the end of the trial, choose a plan that works for you." },
  { q: "Can I switch plans later?", a: "Absolutely! You can upgrade or downgrade your plan at any time. Changes take effect immediately and we'll prorate the difference." },
  { q: "Is my data secure?", a: "Security is our top priority. We use AES-256 encryption, are SOC 2 Type II certified, and undergo regular third-party security audits. Your data is always encrypted at rest and in transit." },
  { q: "Do you offer refunds?", a: "Yes! We offer a 30-day money-back guarantee. If you're not satisfied with Nexus, contact our support team and we'll process a full refund, no questions asked." },
];
function FAQ() {
  const [open, setOpen] = useState(null);
  return (
    <section id="faq" className="py-24 relative z-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center mb-16">
          <span className="text-indigo-400 text-sm font-semibold tracking-widest uppercase">FAQ</span>
          <h2 className="text-3xl sm:text-5xl font-black mt-3 mb-4 text-white">
            Got{" "}
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg,#818cf8,#a78bfa)" }}>Questions?</span>
          </h2>
        </Reveal>
        <Reveal className="space-y-4">
          {FAQS.map((f, i) => (
            <div key={i} className="rounded-xl overflow-hidden" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
              <button
                className="w-full flex items-center justify-between p-5 text-left font-semibold text-sm text-white hover:text-indigo-400 transition-colors"
                onClick={() => setOpen(open === i ? null : i)}
              >
                {f.q}
                <svg
                  className="w-5 h-5 transition-transform duration-300"
                  style={{ transform: open === i ? "rotate(180deg)" : "rotate(0)" }}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div
                className="overflow-hidden transition-all duration-500"
                style={{ maxHeight: open === i ? 200 : 0 }}
              >
                <p className="px-5 pb-5 text-sm text-gray-400">{f.a}</p>
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

// ── Contact ───────────────────────────────────────────────────────────────────
function Contact({ onToast }) {
  function handleSubmit(e) {
    e.preventDefault();
    onToast("Message sent successfully! We'll be in touch.");
    e.target.reset();
  }
  return (
    <section id="contact" className="py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl p-8 sm:p-12 lg:p-16 overflow-hidden" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl" style={{ background: "rgba(99,102,241,0.1)" }} />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full blur-3xl" style={{ background: "rgba(139,92,246,0.1)" }} />
          <div className="grid lg:grid-cols-2 gap-12 relative z-10">
            <Reveal direction="left">
              <span className="text-indigo-400 text-sm font-semibold tracking-widest uppercase">Get In Touch</span>
              <h2 className="text-3xl sm:text-4xl font-black mt-3 mb-4 text-white">
                Ready to{" "}
                <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg,#818cf8,#a78bfa)" }}>Get Started?</span>
              </h2>
              <p className="text-gray-400 mb-8">Join thousands of teams already building the future with Nexus. Start your free trial today.</p>
              <div className="space-y-4">
                {[["📧", "Email Us", "hello@nexus.io"], ["💬", "Live Chat", "Available 24/7"], ["📍", "Location", "San Francisco, CA"]].map(([icon, title, sub]) => (
                  <div key={title} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(99,102,241,0.2)" }}>{icon}</div>
                    <div>
                      <p className="text-sm font-medium text-white">{title}</p>
                      <p className="text-xs text-gray-400">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal direction="right">
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid sm:grid-cols-2 gap-4">
                  {["First Name", "Last Name"].map((ph) => (
                    <div key={ph}>
                      <label className="text-sm font-medium text-gray-300 mb-1 block">{ph}</label>
                      <input type="text" placeholder={ph.split(" ")[0]} required className="w-full px-4 py-3 rounded-xl text-white text-sm" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", outline: "none" }} />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-300 mb-1 block">Email</label>
                  <input type="email" placeholder="john@example.com" required className="w-full px-4 py-3 rounded-xl text-white text-sm" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", outline: "none" }} />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-300 mb-1 block">Message</label>
                  <textarea rows={4} placeholder="Tell us about your project..." required className="w-full px-4 py-3 rounded-xl text-white text-sm resize-none" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", outline: "none" }} />
                </div>
                <button type="submit" className="w-full py-4 rounded-xl font-semibold text-white text-sm" style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
                  Send Message →
                </button>
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="py-16 relative z-10" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-lg text-white" style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>N</div>
              <span className="text-xl font-bold text-white">Nexus</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">Empowering teams to build the future, faster.</p>
            <div className="flex gap-3 mt-4">
              {["𝕏", "in", "gh"].map((s) => (
                <a key={s} href="#" className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-all" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>{s}</a>
              ))}
            </div>
          </div>
          {[
            { title: "Product", links: ["Features", "Pricing", "Changelog", "Docs"] },
            { title: "Company", links: ["About", "Blog", "Careers", "Contact"] },
            { title: "Legal", links: ["Privacy", "Terms", "Security"] },
          ].map((col) => (
            <div key={col.title}>
              <h4 className="font-semibold mb-4 text-sm text-white">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l}><a href="#" className="text-sm text-gray-400 hover:text-indigo-400 transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="pt-8 text-center" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <p className="text-xs text-gray-500">© 2025 Nexus. All rights reserved. Built with ❤️ for developers.</p>
        </div>
      </div>
    </footer>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function NexusLanding() {
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState({ visible: false, msg: "" });
  const [backTop, setBackTop] = useState(false);

  const showToast = useCallback((msg) => {
    setToast({ visible: true, msg });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 3000);
  }, []);

  useEffect(() => {
    const fn = () => setBackTop(window.scrollY > 500);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <div className="bg-slate-950 text-white overflow-x-hidden min-h-screen">
      <Navbar onGetStarted={() => setModalOpen(true)} />
      <Hero onGetStarted={() => setModalOpen(true)} onToast={showToast} />
      <Marquee />
      <Features />
      <Stats />
      <Pricing onGetStarted={() => setModalOpen(true)} />
      <Testimonials />
      <FAQ />
      <Contact onToast={showToast} />
      <Footer />
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} onToast={showToast} />
      <Toast visible={toast.visible} msg={toast.msg} />
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-8 left-8 z-50 w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 hover:bg-indigo-500/20"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          opacity: backTop ? 1 : 0,
          pointerEvents: backTop ? "auto" : "none",
          transform: backTop ? "translateY(0)" : "translateY(20px)",
        }}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
      </button>
    </div>
  );
}

