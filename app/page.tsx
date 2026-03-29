"use client";

import { useState, useEffect } from "react";
import { HomePageSkeleton } from "@/components/SkeletonUI";
import Link from "next/link";

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Show skeleton for at least 900ms, then reveal real UI
    const timer = setTimeout(() => setIsLoading(false), 900);
    return () => clearTimeout(timer);
  }, []);

  // Before mount (SSR) or during loading → render skeleton
  if (!mounted || isLoading) {
    return <HomePageSkeleton />;
  }

  // ─── REAL PAGE BELOW — identical to original ───────────────────────────
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --ink: #0a0a0f;
          --paper: #f5f3ee;
          --accent: #e8440a;
          --accent2: #1a6bff;
          --muted: #8a8680;
          --border: rgba(10,10,15,0.1);
          --card-bg: #ffffff;
          --grain: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
        }

        html { scroll-behavior: smooth; }

        body {
          font-family: 'DM Sans', sans-serif;
          background-color: var(--paper);
          color: var(--ink);
          min-height: 100vh;
          overflow-x: hidden;
        }

        body::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image: var(--grain);
          background-size: 200px 200px;
          pointer-events: none;
          z-index: 9999;
          opacity: 0.4;
        }

        nav {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 clamp(1.5rem, 5vw, 4rem);
          height: 64px;
          background: rgba(245,243,238,0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
        }

        .nav-logo {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 1.1rem;
          letter-spacing: -0.02em;
          color: var(--ink);
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .nav-logo-dot {
          width: 8px; height: 8px;
          border-radius: 50%;
          background: var(--accent);
          display: inline-block;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 2rem;
          list-style: none;
        }

        .nav-links a {
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--muted);
          text-decoration: none;
          transition: color 0.2s;
          letter-spacing: 0.01em;
        }

        .nav-links a:hover { color: var(--ink); }

        .nav-cta {
          font-family: 'Syne', sans-serif;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--paper) !important;
          background: var(--ink);
          padding: 0.5rem 1.25rem;
          border-radius: 100px;
          text-decoration: none;
          transition: background 0.2s, transform 0.15s !important;
        }

        .nav-cta:hover {
          background: var(--accent) !important;
          transform: translateY(-1px);
          color: var(--paper) !important;
        }

        .hero {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 6rem clamp(1.5rem, 5vw, 4rem) 4rem;
          position: relative;
          text-align: center;
          overflow: hidden;
        }

        .hero-bg-circle {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
        }

        .hero-bg-circle-1 {
          width: 700px; height: 700px;
          background: radial-gradient(circle, rgba(232,68,10,0.08) 0%, transparent 70%);
          top: -200px; left: -200px;
        }

        .hero-bg-circle-2 {
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(26,107,255,0.07) 0%, transparent 70%);
          bottom: -100px; right: -100px;
        }

        .hero-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--accent);
          border: 1px solid rgba(232,68,10,0.25);
          background: rgba(232,68,10,0.06);
          padding: 0.35rem 1rem;
          border-radius: 100px;
          margin-bottom: 2rem;
          opacity: 0;
          transform: translateY(16px);
          animation: fadeUp 0.6s ease forwards 0.1s;
        }

        .hero-eyebrow-dot {
          width: 5px; height: 5px;
          border-radius: 50%;
          background: var(--accent);
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }

        .hero-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(3rem, 8vw, 7.5rem);
          font-weight: 800;
          line-height: 0.95;
          letter-spacing: -0.04em;
          color: var(--ink);
          max-width: 16ch;
          opacity: 0;
          transform: translateY(20px);
          animation: fadeUp 0.7s ease forwards 0.25s;
        }

        .hero-title-accent {
          color: var(--accent);
          position: relative;
          display: inline-block;
        }

        .hero-title-accent::after {
          content: '';
          position: absolute;
          bottom: 4px; left: 0; right: 0;
          height: 3px;
          background: var(--accent);
          border-radius: 2px;
          transform: scaleX(0);
          transform-origin: left;
          animation: lineReveal 0.5s ease forwards 0.9s;
        }

        @keyframes lineReveal {
          to { transform: scaleX(1); }
        }

        .hero-desc {
          font-size: clamp(1rem, 2vw, 1.2rem);
          font-weight: 300;
          color: var(--muted);
          max-width: 52ch;
          line-height: 1.7;
          margin-top: 1.75rem;
          opacity: 0;
          transform: translateY(16px);
          animation: fadeUp 0.6s ease forwards 0.45s;
        }

        .hero-stats {
          display: flex;
          gap: 2.5rem;
          margin-top: 3rem;
          opacity: 0;
          transform: translateY(16px);
          animation: fadeUp 0.6s ease forwards 0.6s;
        }

        .stat { text-align: center; }

        .stat-num {
          font-family: 'Syne', sans-serif;
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--ink);
          letter-spacing: -0.03em;
        }

        .stat-label {
          font-size: 0.75rem;
          color: var(--muted);
          letter-spacing: 0.05em;
          text-transform: uppercase;
          margin-top: 0.15rem;
        }

        .stat-divider {
          width: 1px;
          background: var(--border);
          align-self: stretch;
        }

        .scroll-hint {
          position: absolute;
          bottom: 2rem;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          opacity: 0;
          animation: fadeUp 0.6s ease forwards 1.2s;
        }

        .scroll-hint-text {
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--muted);
        }

        .scroll-line {
          width: 1px;
          height: 40px;
          background: linear-gradient(to bottom, var(--muted), transparent);
          animation: scrollDrop 1.5s ease-in-out infinite;
        }

        @keyframes scrollDrop {
          0% { transform: scaleY(0); transform-origin: top; opacity: 0; }
          40% { transform: scaleY(1); transform-origin: top; opacity: 1; }
          60% { transform: scaleY(1); transform-origin: bottom; opacity: 1; }
          100% { transform: scaleY(0); transform-origin: bottom; opacity: 0; }
        }

        @keyframes fadeUp {
          to { opacity: 1; transform: translateY(0); }
        }

        .cards-section {
          padding: clamp(4rem, 8vw, 8rem) clamp(1.5rem, 5vw, 4rem);
          max-width: 1200px;
          margin: 0 auto;
        }

        .cards-label {
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--muted);
          margin-bottom: 1rem;
        }

        .cards-heading {
          font-family: 'Syne', sans-serif;
          font-size: clamp(1.75rem, 4vw, 3rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          color: var(--ink);
          margin-bottom: 3.5rem;
          max-width: 22ch;
        }

        .cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 480px), 1fr));
          gap: 1.5rem;
        }

        .card {
          background: var(--card-bg);
          border: 1px solid var(--border);
          border-radius: 24px;
          padding: 2.5rem;
          position: relative;
          overflow: hidden;
          cursor: pointer;
          transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s ease, border-color 0.3s ease;
        }

        .card:hover {
          transform: translateY(-6px);
          box-shadow: 0 32px 64px rgba(10,10,15,0.1);
        }

        .card--text:hover { border-color: rgba(232,68,10,0.3); }
        .card--sign:hover { border-color: rgba(26,107,255,0.3); }

        .card-bg-blob {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          transition: transform 0.5s ease, opacity 0.3s ease;
          opacity: 0;
        }

        .card:hover .card-bg-blob { opacity: 1; transform: scale(1.2); }

        .card--text .card-bg-blob {
          width: 300px; height: 300px;
          background: radial-gradient(circle, rgba(232,68,10,0.06) 0%, transparent 70%);
          top: -80px; right: -80px;
        }

        .card--sign .card-bg-blob {
          width: 300px; height: 300px;
          background: radial-gradient(circle, rgba(26,107,255,0.07) 0%, transparent 70%);
          top: -80px; right: -80px;
        }

        .card-icon-wrap {
          width: 56px; height: 56px;
          border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 2rem;
          position: relative;
          overflow: hidden;
        }

        .card--text .card-icon-wrap { background: rgba(232,68,10,0.1); }
        .card--sign .card-icon-wrap { background: rgba(26,107,255,0.1); }

        .card-icon { font-size: 1.5rem; }

        .card-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.7rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          padding: 0.3rem 0.75rem;
          border-radius: 100px;
          margin-bottom: 1rem;
        }

        .card--text .card-tag { color: var(--accent); background: rgba(232,68,10,0.08); }
        .card--sign .card-tag { color: var(--accent2); background: rgba(26,107,255,0.08); }

        .card-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(1.5rem, 3vw, 2.25rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          color: var(--ink);
          line-height: 1.1;
          margin-bottom: 1rem;
        }

        .card-desc {
          font-size: 0.95rem;
          font-weight: 300;
          color: var(--muted);
          line-height: 1.7;
          margin-bottom: 2rem;
          max-width: 38ch;
        }

        .card-features {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          margin-bottom: 2.5rem;
        }

        .card-feature {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-size: 0.875rem;
          color: var(--ink);
        }

        .feature-check {
          width: 18px; height: 18px;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          font-size: 0.65rem;
        }

        .card--text .feature-check { background: rgba(232,68,10,0.12); color: var(--accent); }
        .card--sign .feature-check { background: rgba(26,107,255,0.12); color: var(--accent2); }

        .card-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          font-family: 'Syne', sans-serif;
          font-size: 0.85rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          border: none;
          cursor: pointer;
          padding: 0.85rem 1.75rem;
          border-radius: 100px;
          transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.2s ease;
          position: relative;
          overflow: hidden;
          text-decoration: none;
        }

        .card--text .card-btn { background: var(--accent); color: white; }
        .card--sign .card-btn { background: var(--accent2); color: white; }

        .card-btn:hover {
          transform: translateY(-2px) scale(1.03);
          box-shadow: 0 12px 32px rgba(0,0,0,0.2);
        }

        .card-btn-arrow { transition: transform 0.2s ease; }
        .card-btn:hover .card-btn-arrow { transform: translateX(4px); }

        .card-number {
          position: absolute;
          top: 2rem; right: 2.5rem;
          font-family: 'Syne', sans-serif;
          font-size: 5rem;
          font-weight: 800;
          color: var(--ink);
          opacity: 0.04;
          line-height: 1;
          pointer-events: none;
          user-select: none;
        }

        .how-section {
          background: var(--ink);
          padding: clamp(4rem, 8vw, 8rem) clamp(1.5rem, 5vw, 4rem);
          position: relative;
          overflow: hidden;
        }

        .how-section::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image: var(--grain);
          background-size: 200px 200px;
          opacity: 0.5;
          pointer-events: none;
        }

        .how-inner { max-width: 1200px; margin: 0 auto; position: relative; }

        .how-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: 4rem;
          flex-wrap: wrap;
          gap: 1.5rem;
        }

        .how-label {
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: rgba(245,243,238,0.4);
          margin-bottom: 0.75rem;
        }

        .how-heading {
          font-family: 'Syne', sans-serif;
          font-size: clamp(1.75rem, 4vw, 3rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          color: var(--paper);
          line-height: 1.05;
        }

        .how-steps {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1px;
          background: rgba(245,243,238,0.1);
          border: 1px solid rgba(245,243,238,0.1);
          border-radius: 20px;
          overflow: hidden;
        }

        .how-step {
          padding: 2.5rem 2rem;
          background: var(--ink);
          position: relative;
          transition: background 0.3s ease;
        }

        .how-step:hover { background: rgba(245,243,238,0.04); }

        .how-step-num {
          font-family: 'Syne', sans-serif;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: rgba(245,243,238,0.3);
          margin-bottom: 1.5rem;
        }

        .how-step-icon { font-size: 2rem; margin-bottom: 1.25rem; display: block; }

        .how-step-title {
          font-family: 'Syne', sans-serif;
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--paper);
          margin-bottom: 0.75rem;
          letter-spacing: -0.02em;
        }

        .how-step-desc {
          font-size: 0.875rem;
          color: rgba(245,243,238,0.5);
          line-height: 1.65;
          font-weight: 300;
        }

        footer {
          padding: 3rem clamp(1.5rem, 5vw, 4rem);
          border-top: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .footer-logo {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 1rem;
          letter-spacing: -0.02em;
          color: var(--ink);
        }

        .footer-copy { font-size: 0.8rem; color: var(--muted); }

        @media (max-width: 640px) {
          .nav-links { display: none; }
          .hero-stats { gap: 1.5rem; }
          .stat-num { font-size: 1.4rem; }
          .how-steps { grid-template-columns: 1fr; }
        }
      `}</style>

      <nav>
        <a href="#" className="nav-logo">
          <span className="nav-logo-dot" />
          SignBridge
        </a>
        <ul className="nav-links">
          <li><a href="#features">Features</a></li>
          <li><a href="#how">How It Works</a></li>
          <li><a href="#try" className="nav-cta">Try Free</a></li>
        </ul>
      </nav>

      <section className="hero">
        <div className="hero-bg-circle hero-bg-circle-1" />
        <div className="hero-bg-circle hero-bg-circle-2" />
        <div className="hero-eyebrow">
          <span className="hero-eyebrow-dot" />
          AI-Powered Communication
        </div>
        <h1 className="hero-title">
          Breaking the{" "}
          <span className="hero-title-accent">Silence</span>{" "}
          Barrier
        </h1>
        <p className="hero-desc">
          Real-time, bidirectional translation between text and sign language.
          Powered by computer vision and natural language AI — designed for
          everyone, everywhere.
        </p>
        <div className="hero-stats">
          <div className="stat">
            <div className="stat-num">99.2%</div>
            <div className="stat-label">Accuracy</div>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <div className="stat-num">&lt;0.4s</div>
            <div className="stat-label">Latency</div>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <div className="stat-num">ASL+</div>
            <div className="stat-label">Languages</div>
          </div>
        </div>
        <div className="scroll-hint">
          <span className="scroll-hint-text">Explore</span>
          <div className="scroll-line" />
        </div>
      </section>

      <section className="cards-section" id="features">
        <p className="cards-label">Core Modes</p>
        <h2 className="cards-heading">Choose your direction of translation</h2>
        <div className="cards-grid">
          <div className="card card--text">
            <div className="card-bg-blob" />
            <span className="card-number">01</span>
            <div className="card-icon-wrap"><span className="card-icon">✍️</span></div>
            <span className="card-tag"><span>●</span> Text to Sign</span>
            <h3 className="card-title">Type it.<br />Watch it Sign.</h3>
            <p className="card-desc">Enter any text and watch our AI avatar translate it into fluid, accurate sign language in real time.</p>
            <ul className="card-features">
              {["Animated 3D avatar rendering","Sentence-level context awareness","Adjustable playback speed"].map(f=>(
                <li key={f} className="card-feature"><span className="feature-check">✓</span>{f}</li>
              ))}
            </ul>
            <Link href="/text-to-sign" className="card-btn">
  Start Translating
  <span className="card-btn-arrow">→</span>
</Link>
          </div>
          <div className="card card--sign">
            <div className="card-bg-blob" />
            <span className="card-number">02</span>
            <div className="card-icon-wrap"><span className="card-icon">🤟</span></div>
            <span className="card-tag"><span>●</span> Sign to Text</span>
            <h3 className="card-title">Sign it.<br />Read the Words.</h3>
            <p className="card-desc">Use your camera to sign naturally. Our computer vision model recognizes your gestures and converts them to text instantly.</p>
            <ul className="card-features">
              {["Live webcam hand tracking","Continuous gesture recognition","Text-to-speech output"].map(f=>(
                <li key={f} className="card-feature"><span className="feature-check">✓</span>{f}</li>
              ))}
            </ul>
            <Link href="/sign-to-text" className="card-btn">
  Open Camera
  <span className="card-btn-arrow">→</span>
</Link>
          </div>
        </div>
      </section>

      <section className="how-section" id="how">
        <div className="how-inner">
          <div className="how-header">
            <div>
              <p className="how-label">The Process</p>
              <h2 className="how-heading">How SignBridge<br />works its magic</h2>
            </div>
          </div>
          <div className="how-steps">
            {[
              { num:"01", icon:"🎯", title:"Input Detection",   desc:"Capture text input or live video feed from your device's camera with millisecond precision." },
              { num:"02", icon:"🧠", title:"AI Processing",     desc:"Our neural network interprets gestures or parses language using context-aware deep learning models." },
              { num:"03", icon:"⚡", title:"Real-Time Render",  desc:"Translations are generated and rendered in under 400ms — smooth enough for live conversation." },
              { num:"04", icon:"🔄", title:"Bidirectional Flow",desc:"Switch between modes seamlessly. The system adapts to your communication direction instantly." },
            ].map(step=>(
              <div key={step.num} className="how-step">
                <div className="how-step-num">{step.num}</div>
                <span className="how-step-icon">{step.icon}</span>
                <h4 className="how-step-title">{step.title}</h4>
                <p className="how-step-desc">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer>
        <div className="footer-logo">SignBridge</div>
        <p className="footer-copy">© {new Date().getFullYear()} SignBridge. Built for inclusive communication.</p>
      </footer>
    </>
  );
}
