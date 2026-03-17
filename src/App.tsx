import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

const modeContent = {
  automation: {
    title: "CI/CD Automation",
    description: "Reliable delivery pipelines with fast feedback, environment parity, and guardrails that keep releases safe.",
    stats: ["GitHub Actions workflows", "Quality gates and approvals", "Zero-downtime deploy strategies"],
  },
  cloud: {
    title: "Cloud Infrastructure",
    description: "Scalable infrastructure with clear ownership boundaries, cost-aware architecture, and strong security defaults.",
    stats: ["Infrastructure as Code", "Container-first platforms", "Network and secret hardening"],
  },
  sre: {
    title: "Observability and SRE",
    description: "Actionable telemetry, on-call readiness, and incident response loops that improve reliability every sprint.",
    stats: ["Metrics, logs, and tracing", "SLO and alert tuning", "Postmortems and runbooks"],
  },
};

type ModeKey = keyof typeof modeContent;

export default function App() {
  const [activeSection, setActiveSection] = useState("home");
  const [activeMode, setActiveMode] = useState<ModeKey>("automation");
  const [wordIndex, setWordIndex] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const rotatingWords = useMemo(() => ["DevOps Engineer", "Cloud Builder", "Automation Focused", "SRE Mindset"], []);

  const { scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, { stiffness: 140, damping: 24, mass: 0.2 });
  const heroY = useTransform(scrollYProgress, [0, 0.5], [0, 120]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % rotatingWords.length);
    }, 1800);

    return () => window.clearInterval(interval);
  }, [rotatingWords.length]);

  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter((section): section is HTMLElement => Boolean(section));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { threshold: 0.45 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateMouse = (event: MouseEvent) => {
      setMousePosition({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener("pointermove", updateMouse);
    return () => window.removeEventListener("pointermove", updateMouse);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f7f8ff] text-slate-800">
      <motion.div
        className="fixed left-0 top-0 z-50 h-1 w-full origin-left bg-gradient-to-r from-sky-300 via-blue-300 to-violet-300"
        style={{ scaleX: progressScale }}
      />

      <motion.div
        className="pointer-events-none fixed z-10 hidden h-56 w-56 rounded-full bg-sky-300/30 blur-3xl md:block"
        animate={{ x: mousePosition.x - 112, y: mousePosition.y - 112 }}
        transition={{ type: "spring", stiffness: 90, damping: 20, mass: 0.4 }}
      />

      <div className="pointer-events-none absolute inset-0">
        <motion.div
          className="absolute -left-28 top-20 h-80 w-80 rounded-full bg-sky-200/70 blur-3xl"
          animate={{ y: [0, 40, 0], x: [0, 30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -right-32 top-56 h-96 w-96 rounded-full bg-violet-200/70 blur-3xl"
          animate={{ y: [0, -40, 0], x: [0, -30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <header className="fixed top-0 z-40 w-full">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 backdrop-blur-md">
          <a href="#home" className="text-2xl font-black tracking-[0.25em] text-blue-600">
            HASAN
          </a>
          <ul className="flex items-center gap-2 text-sm font-medium text-slate-700/90">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="relative rounded-full px-4 py-2 transition-colors hover:text-blue-700"
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="active-nav"
                        className="absolute inset-0 -z-10 rounded-full bg-blue-200/70"
                        transition={{ type: "spring", stiffness: 380, damping: 28 }}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      <main>
        <section id="home" className="relative flex min-h-screen items-center justify-center px-6 pt-24">
          <motion.div className="mx-auto max-w-4xl text-center" style={{ y: heroY }}>
              <motion.p
                className="mb-5 text-sm uppercase tracking-[0.45em] text-blue-500"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
                Hasan Khan | DevOps
            </motion.p>

            <motion.h1
              className="bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-500 bg-clip-text text-6xl font-black leading-none tracking-tight text-transparent sm:text-7xl md:text-8xl"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7 }}
            >
              HASAN
            </motion.h1>

            <div className="mt-6 h-12 text-2xl font-semibold text-slate-700 sm:text-3xl">
              <AnimatePresence mode="wait">
                <motion.p
                  key={rotatingWords[wordIndex]}
                  initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -16, filter: "blur(8px)" }}
                  transition={{ duration: 0.4 }}
                >
                  {rotatingWords[wordIndex]}
                </motion.p>
              </AnimatePresence>
            </div>

            <motion.p
              className="mx-auto mt-4 max-w-2xl text-lg text-slate-600"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
                I design resilient cloud platforms, automate delivery pipelines, and build infrastructure that scales with confidence.
            </motion.p>

            <motion.div
              className="mt-10 flex flex-wrap items-center justify-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <motion.a
                href="#projects"
                className="rounded-full bg-sky-300 px-8 py-3 text-sm font-semibold text-slate-900"
                whileHover={{ y: -4, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                Explore Stack
              </motion.a>
              <motion.a
                href="#contact"
                className="rounded-full border border-blue-300/60 px-8 py-3 text-sm font-semibold text-blue-700"
                whileHover={{ y: -4, scale: 1.03, borderColor: "rgba(59, 130, 246, 0.8)" }}
                whileTap={{ scale: 0.97 }}
              >
                Connect With Hasan
              </motion.a>
            </motion.div>
          </motion.div>
        </section>

        <section id="about" className="px-6 py-28">
          <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:items-center">
            <motion.h2
              className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.45 }}
            >
              DevOps Engineer focused on speed, stability, and secure delivery.
            </motion.h2>
            <motion.p
              className="text-lg leading-relaxed text-slate-600"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.45 }}
            >
              I work across CI/CD, cloud infrastructure, and observability to help teams ship faster without sacrificing reliability. From build pipelines to production operations, I keep systems dependable and developer workflows efficient.
            </motion.p>
          </div>
        </section>

        <section id="projects" className="px-6 py-28">
          <div className="mx-auto max-w-6xl">
            <motion.h3
              className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
            >
              Interactive DevOps Focus Areas
            </motion.h3>
            <p className="mt-3 max-w-2xl text-slate-600">
              Switch modes to see how Hasan approaches automation, cloud architecture, and reliability engineering.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              {(Object.keys(modeContent) as ModeKey[]).map((mode) => {
                const active = activeMode === mode;
                return (
                  <motion.button
                    key={mode}
                    type="button"
                    className="relative rounded-full border border-blue-300/70 px-5 py-2.5 text-sm font-medium capitalize text-slate-700"
                    onClick={() => setActiveMode(mode)}
                    whileTap={{ scale: 0.96 }}
                  >
                    {mode}
                    {active && (
                      <motion.span
                        layoutId="active-mode"
                        className="absolute inset-0 -z-10 rounded-full bg-blue-200/80"
                        transition={{ type: "spring", stiffness: 360, damping: 26 }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>

            <motion.div
              key={activeMode}
              className="mt-8 border-t border-blue-300/60 pt-8"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <h4 className="text-2xl font-semibold text-blue-700">{modeContent[activeMode].title}</h4>
              <p className="mt-3 max-w-3xl text-slate-600">{modeContent[activeMode].description}</p>
              <ul className="mt-6 grid gap-3 text-slate-700 sm:grid-cols-3">
                {modeContent[activeMode].stats.map((item) => (
                  <li key={item} className="border-b border-blue-300/60 pb-2">
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>

        <section id="contact" className="px-6 py-28 pb-32">
          <motion.div
            className="mx-auto max-w-4xl text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
          >
            <p className="text-sm uppercase tracking-[0.4em] text-blue-500">Let&apos;s Build</p>
            <h5 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">Connect with Hasan Khan</h5>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <motion.a
                href="https://github.com/hasannkhann07"
                target="_blank"
                rel="noreferrer"
                className="inline-flex rounded-full bg-sky-300 px-8 py-3 text-sm font-semibold text-slate-900 transition hover:bg-sky-200"
                whileHover={{ y: -3, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                GitHub: hasannkhann07
              </motion.a>
              <motion.a
                href="https://www.linkedin.com/in/hasannkhann/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex rounded-full border border-blue-300/60 px-8 py-3 text-sm font-semibold text-blue-700 transition hover:border-blue-500 hover:text-blue-900"
                whileHover={{ y: -3, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                LinkedIn Profile
              </motion.a>
            </div>
          </motion.div>
        </section>
      </main>
    </div>
  );
}
