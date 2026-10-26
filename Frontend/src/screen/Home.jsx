import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AboutTeam from "../components/AboutTeam";
import { motion } from "framer-motion";
import ThemeToggle from "../components/common/ThemeToggle";
import { useTheme } from "../theme/ThemeContext";
import {
  Code2,
  Terminal,
  Trophy,
  ShieldCheck,
  Users,
  BarChart3,
  ArrowRight,
  Menu,
  X,
  Cpu,
  Clock,
  Sparkles,
  Play
} from "lucide-react";

const Home = () => {
  const navigate = useNavigate();
  const featuresRef = useRef(null);
  const workflowRef = useRef(null);
  const founderRef = useRef(null);
  const { isDark } = useTheme();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Select background image based on current theme
  const targetBg = isDark ? "/Home-dark-bg.png" : "/Home-light-bg.jpg";
  const [currentBg, setCurrentBg] = useState(targetBg);
  const [isLoaded, setIsLoaded] = useState(false);

  const scrollTo = (ref) => {
    setMobileMenuOpen(false);
    ref.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    setIsLoaded(false);
    const img = new Image();
    img.src = targetBg;
    img.onload = () => {
      setCurrentBg(targetBg);
      setIsLoaded(true);
    };
  }, [targetBg]);

  const features = [
    {
      icon: Terminal,
      title: "Monaco Cloud Editor & Runner",
      description: "Write, test, and debug code inside an industry-standard Monaco IDE with multi-language syntax highlighting.",
      badge: "In-Browser IDE"
    },
    {
      icon: Cpu,
      title: "Multi-Language Sandboxed Execution",
      description: "Execute C++, Java, Python, and JavaScript code securely with strict resource sandboxing, execution timers, and custom STDIN input.",
      badge: "C++ • Java • Python • JS"
    },
    {
      icon: Trophy,
      title: "Synchronized Live Contests",
      description: "Host real-time coding competitions with live WebSocket countdowns, instant scoring, and automated rank recalculation.",
      badge: "Real-time Sockets"
    },
    {
      icon: ShieldCheck,
      title: "Integrity & Anti-Cheat Auditing",
      description: "Monitor test integrity with built-in activity tracking that records tab switches and full-screen exits for every participant.",
      badge: "Fair Assessments"
    },
    {
      icon: Users,
      title: "Academic Cohorts & Batch Management",
      description: "Organize students into batches, bulk import participants using Excel, and dispatch tailored coding assignments seamlessly.",
      badge: "Cohort Tracking"
    },
    {
      icon: BarChart3,
      title: "Granular Performance Analytics",
      description: "Inspect student testcase pass rates, execution times, score distributions, and submitted source code with one-click Excel exports.",
      badge: "Rich Insights"
    }
  ];

  const workflowSteps = [
    {
      step: "01",
      title: "Curate & Configure",
      description: "Instructors create algorithmic problems, configure hidden and sample test cases, and organize cohorts into dedicated batches."
    },
    {
      step: "02",
      title: "Code & Compete",
      description: "Students participate in live contests or practice in the playground with instant compiler feedback and test case verdicts."
    },
    {
      step: "03",
      title: "Analyze & Benchmark",
      description: "Automated ranking boards calculate scores in real time, giving instructors detailed submission breakdowns and integrity reports."
    }
  ];

  return (
    <div className="w-full min-h-screen bg-bg-primary text-text-primary transition-colors duration-200">
      {/* Sticky Glassmorphic Navbar */}
      <header className="sticky top-0 z-40 bg-bg-secondary/85 backdrop-blur-md border-b border-border-primary px-4 sm:px-8 py-3 flex items-center justify-between transition-colors duration-200 shadow-xs">
        {/* Brand */}
        <div 
          onClick={() => navigate("/")}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-brand-primary flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform duration-200">
            <Code2 size={20} />
          </div>
          <h2 className="font-extrabold text-xl sm:text-2xl text-text-primary tracking-tight">
            Code<span className="text-brand-primary">Fusion</span>
          </h2>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-text-secondary">
          <button 
            onClick={() => scrollTo(featuresRef)}
            className="hover:text-text-primary transition-colors cursor-pointer"
          >
            Features
          </button>
          <button 
            onClick={() => scrollTo(workflowRef)}
            className="hover:text-text-primary transition-colors cursor-pointer"
          >
            How It Works
          </button>
          <button 
            onClick={() => navigate("/playground")}
            className="hover:text-text-primary transition-colors cursor-pointer"
          >
            Playground
          </button>
          <button 
            onClick={() => scrollTo(founderRef)}
            className="hover:text-text-primary transition-colors cursor-pointer"
          >
            Founder
          </button>
        </nav>

        {/* Action Controls */}
        <div className="hidden sm:flex items-center gap-3">
          <ThemeToggle size="md" />
          <button
            onClick={() => navigate("/login")}
            className="bg-brand-primary hover:bg-brand-hover text-white px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-200 cursor-pointer shadow-xs hover:shadow"
          >
            Sign In
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex sm:hidden items-center gap-2">
          <ThemeToggle size="sm" />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden bg-bg-secondary border-b border-border-primary px-4 py-4 space-y-3 animate-fadeIn">
          <button 
            onClick={() => scrollTo(featuresRef)}
            className="block w-full text-left py-2 px-3 rounded-lg text-sm font-medium text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
          >
            Platform Features
          </button>
          <button 
            onClick={() => scrollTo(workflowRef)}
            className="block w-full text-left py-2 px-3 rounded-lg text-sm font-medium text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
          >
            How It Works
          </button>
          <button 
            onClick={() => { setMobileMenuOpen(false); navigate("/playground"); }}
            className="block w-full text-left py-2 px-3 rounded-lg text-sm font-medium text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
          >
            Code Playground
          </button>
          <button 
            onClick={() => scrollTo(founderRef)}
            className="block w-full text-left py-2 px-3 rounded-lg text-sm font-medium text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
          >
            Meet the Founder
          </button>
          <button
            onClick={() => { setMobileMenuOpen(false); navigate("/login"); }}
            className="w-full text-center bg-brand-primary text-white py-2.5 rounded-xl text-sm font-semibold shadow-xs"
          >
            Sign In
          </button>
        </div>
      )}

      {/* Hero Section — Left Aligned without Artificial mx-auto */}
      <section
        id="hero"
        style={{ backgroundImage: `url("${currentBg}")` }}
        className={`bg-cover bg-center h-[92vh] w-full relative flex items-center transition-opacity duration-700 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Subtle dark gradient overlay to ensure text contrast in both modes */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent dark:from-black/85 dark:via-black/60 dark:to-transparent" />

        <div className="relative z-10 h-full flex flex-col justify-center px-6 md:px-12 lg:px-20 max-w-4xl gap-3 md:gap-5">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-white font-extrabold text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl tracking-tight drop-shadow-md"
          >
            Shaping Your{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
              Success
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-slate-200 text-base sm:text-xl md:text-2xl lg:text-3xl max-w-2xl font-normal drop-shadow"
          >
            “Not just a platform — a playground for coders.”
          </motion.p>

          {/* Action CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-wrap items-center gap-3 sm:gap-4 mt-2"
          >
            <button
              onClick={() => scrollTo(featuresRef)}
              className="group flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-semibold px-5 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:cursor-pointer hover:scale-105 transition-all duration-300"
            >
              <span>Explore Platform</span>
              <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => navigate("/playground")}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 backdrop-blur-sm rounded-xl font-semibold px-5 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base transition-all cursor-pointer hover:scale-105 active:scale-95"
            >
              <Play size={16} />
              <span>Try Playground</span>
            </button>
          </motion.div>
        </div>
      </section>

      {/* Metrics / Highlights Strip */}
      <section className="border-y border-border-primary bg-bg-secondary/60 py-4 sm:py-5 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="p-2">
            <div className="text-xl sm:text-2xl font-extrabold text-brand-primary">Sub-Second</div>
            <div className="text-xs text-text-secondary mt-0.5">Cloud Code Execution</div>
          </div>
          <div className="p-2">
            <div className="text-xl sm:text-2xl font-extrabold text-brand-primary">4+ Languages</div>
            <div className="text-xs text-text-secondary mt-0.5">C++, Java, Python, JS</div>
          </div>
          <div className="p-2">
            <div className="text-xl sm:text-2xl font-extrabold text-brand-primary">Real-Time</div>
            <div className="text-xs text-text-secondary mt-0.5">Socket Leaderboards</div>
          </div>
          <div className="p-2">
            <div className="text-xl sm:text-2xl font-extrabold text-brand-primary">Anti-Cheat</div>
            <div className="text-xs text-text-secondary mt-0.5">Integrity Activity Audits</div>
          </div>
        </div>
      </section>

      {/* Platform Features Section with Balanced Spacing */}
      <section ref={featuresRef} id="features" className="py-10 md:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-primary/10 text-brand-primary text-xs font-semibold uppercase tracking-wider mb-2.5">
            <Cpu size={14} />
            <span>Platform Highlights</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-text-primary tracking-tight">
            Engineered for Modern <span className="text-brand-primary">Coding Excellence</span>
          </h2>
          <p className="mt-2 text-text-secondary text-xs sm:text-sm leading-relaxed">
            Everything universities, coding bootcamps, and instructors need to manage coding cohorts and host frictionless assessments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="bg-bg-card border border-border-primary rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-md hover:border-brand-primary/40 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="w-10 h-10 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                      <Icon size={20} />
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-bg-tertiary text-text-secondary border border-border-primary">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-text-primary mb-1.5">
                    {feat.title}
                  </h3>
                  <p className="text-text-secondary text-xs sm:text-sm leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works / Workflow Section with Balanced Spacing */}
      <section ref={workflowRef} className="py-10 md:py-14 px-4 sm:px-6 lg:px-8 bg-bg-secondary/50 border-y border-border-primary">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-primary/10 text-brand-primary text-xs font-semibold uppercase tracking-wider mb-2.5">
              <Clock size={14} />
              <span>Assessment Architecture</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
              How <span className="text-brand-primary">CodeFusion</span> Works
            </h2>
            <p className="mt-2 text-text-secondary text-xs sm:text-sm">
              A streamlined three-step workflow from problem authoring to verified analytics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {workflowSteps.map((step, idx) => (
              <div 
                key={idx}
                className="bg-bg-card border border-border-primary rounded-2xl p-5 sm:p-6 relative shadow-xs hover:shadow transition-shadow"
              >
                <div className="text-2xl font-extrabold text-brand-primary/30 font-mono mb-2">
                  {step.step}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-text-primary mb-1.5">
                  {step.title}
                </h3>
                <p className="text-text-secondary text-xs sm:text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founder Section */}
      <div ref={founderRef}>
        <AboutTeam />
      </div>

      {/* Modern Platform Footer */}
      <footer className="border-t border-border-primary bg-bg-secondary py-6 px-4 sm:px-8 text-center sm:text-left transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-primary flex items-center justify-center text-white">
              <Code2 size={18} />
            </div>
            <span className="font-bold text-lg text-text-primary tracking-tight">
              Code<span className="text-brand-primary">Fusion</span>
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-xs sm:text-sm text-text-secondary">
            <button 
              onClick={() => scrollTo(featuresRef)}
              className="hover:text-text-primary transition-colors cursor-pointer"
            >
              Features
            </button>
            <button 
              onClick={() => navigate("/playground")}
              className="hover:text-text-primary transition-colors cursor-pointer"
            >
              Playground
            </button>
            <button 
              onClick={() => scrollTo(founderRef)}
              className="hover:text-text-primary transition-colors cursor-pointer"
            >
              About Founder
            </button>
            <button 
              onClick={() => navigate("/login")}
              className="hover:text-text-primary transition-colors cursor-pointer"
            >
              Login
            </button>
          </div>

          <div className="text-xs text-text-muted">
            &copy; {new Date().getFullYear()} CodeFusion SaaS. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
