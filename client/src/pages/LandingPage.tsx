// ============================================================
// LandingPage — Cone Drill Builder
// Sports Command Center landing experience
// Hero → Feature Grid → Sport Showcase → CTA
// ============================================================

import { motion } from "framer-motion";
import { useLocation } from "wouter";
import {
  Play, Zap, Layers, TrendingUp, Video, Share2,
  ChevronRight, Target, Activity, Award
} from "lucide-react";

const SPORTS = [
  { name: "Football", icon: "🏈", color: "#22c55e", drills: 16 },
  { name: "Soccer", icon: "⚽", color: "#3b82f6", drills: 18 },
  { name: "Basketball", icon: "🏀", color: "#f97316", drills: 18 },
  { name: "Baseball", icon: "⚾", color: "#eab308", drills: 6 },
  { name: "Tennis", icon: "🎾", color: "#a855f7", drills: 10 },
  { name: "Hockey", icon: "🏒", color: "#06b6d4", drills: 11 },
  { name: "Lacrosse", icon: "🥍", color: "#f43f5e", drills: 8 },
  { name: "Rugby", icon: "🏉", color: "#84cc16", drills: 8 },
  { name: "Track", icon: "🏃", color: "#fb923c", drills: 1 },
];

const FEATURES = [
  {
    icon: <Play size={22} />,
    color: "#aaff00",
    title: "Animated Drill Simulator",
    desc: "Watch every cone drill come alive with a direction-aware athlete avatar, smooth bezier curves, and cone-flash effects.",
  },
  {
    icon: <Layers size={22} />,
    color: "#3b82f6",
    title: "10 Sport Field Landscapes",
    desc: "Auto-switching SVG field surfaces — Football, Soccer, Basketball, Hockey, Tennis, Track & Field, and more.",
  },
  {
    icon: <Zap size={22} />,
    color: "#f97316",
    title: "Equipment Overlays",
    desc: "Place Agility Ladders, Hurdles, Sprint Sleds, Prowlers, and Resistance Bands directly on the field canvas.",
  },
  {
    icon: <TrendingUp size={22} />,
    color: "#a855f7",
    title: "Progression System",
    desc: "Structured Beginner → Intermediate → Advanced → Elite training plans with weekly schedules and session tracking.",
  },
  {
    icon: <Video size={22} />,
    color: "#f43f5e",
    title: "AI Video Analysis",
    desc: "Upload training footage and let Gemini AI detect drill patterns, extract movement phases, and convert to cone diagrams.",
  },
  {
    icon: <Share2 size={22} />,
    color: "#06b6d4",
    title: "Shareable Drill Links",
    desc: "Encode your full drill setup — field, equipment, lighting — into a single URL for instant team sharing.",
  },
];

const DRILLS_PREVIEW = [
  { name: "5-10-5 Shuttle", sport: "Football", cones: 3, cuts: 2, time: "4.2s" },
  { name: "L-Drill", sport: "Football", cones: 3, cuts: 5, time: "6.9s" },
  { name: "Illinois Agility", sport: "Soccer", cones: 8, cuts: 7, time: "15.2s" },
  { name: "T-Drill", sport: "Basketball", cones: 4, cuts: 4, time: "8.5s" },
  { name: "Spider Drill", sport: "Tennis", cones: 6, cuts: 5, time: "12.0s" },
  { name: "Star Drill", sport: "Hockey", cones: 5, cuts: 5, time: "10.0s" },
];

export default function LandingPage() {
  const [, navigate] = useLocation();

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{
        background: "linear-gradient(180deg, #050810 0%, #0a0d18 40%, #080c14 100%)",
        fontFamily: "Barlow Condensed, Inter, sans-serif",
      }}
    >
      {/* ── TOP NAV ── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-3"
        style={{
          background: "rgba(5,8,16,0.85)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(170,255,0,0.12)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "rgba(170,255,0,0.15)", border: "1px solid rgba(170,255,0,0.4)" }}
          >
            <span style={{ fontSize: 16 }}>🔺</span>
          </div>
          <div>
            <div
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 800,
                fontSize: 16,
                color: "#aaff00",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                lineHeight: 1,
              }}
            >
              Cone Drill Builder
            </div>
            <div style={{ fontSize: 9, color: "rgba(170,255,0,0.5)", letterSpacing: "0.15em", textTransform: "uppercase" }}>
              Change of Direction Simulator
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", letterSpacing: "0.08em" }}>
            20 DRILLS · 9 SPORTS · AI POWERED
          </span>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/simulator")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-black text-sm"
            style={{
              background: "linear-gradient(135deg, #aaff00, #77cc00)",
              color: "#050810",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontFamily: "Barlow Condensed, sans-serif",
              fontSize: 13,
            }}
          >
            <Play size={14} fill="currentColor" />
            Launch Simulator
          </motion.button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section
        className="relative flex flex-col items-center justify-center text-center pt-32 pb-20 px-6"
        style={{ minHeight: "92vh" }}
      >
        {/* Background grid */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(170,255,0,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(170,255,0,0.04) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* Radial glow */}
        <div
          className="absolute pointer-events-none"
          style={{
            top: "30%",
            left: "50%",
            transform: "translate(-50%,-50%)",
            width: 700,
            height: 400,
            background: "radial-gradient(ellipse, rgba(170,255,0,0.08) 0%, transparent 70%)",
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
            style={{
              background: "rgba(170,255,0,0.08)",
              border: "1px solid rgba(170,255,0,0.25)",
              fontSize: 11,
              color: "#aaff00",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            <Activity size={12} />
            Elite Sports Training Platform
          </div>

          <h1
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 900,
              fontSize: "clamp(48px, 8vw, 96px)",
              lineHeight: 0.95,
              letterSpacing: "-0.01em",
              textTransform: "uppercase",
              color: "#ffffff",
              marginBottom: 16,
            }}
          >
            Cone Drill
            <br />
            <span style={{ color: "#aaff00", textShadow: "0 0 40px rgba(170,255,0,0.4)" }}>
              Builder
            </span>
          </h1>

          <p
            style={{
              fontSize: "clamp(15px, 2vw, 20px)",
              color: "rgba(255,255,255,0.55)",
              maxWidth: 560,
              margin: "0 auto 36px",
              lineHeight: 1.5,
              fontFamily: "Inter, sans-serif",
              fontWeight: 400,
            }}
          >
            Design, simulate, and analyze change-of-direction drills across every sport.
            AI-powered video analysis, animated athlete simulation, and elite progression plans.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 0 32px rgba(170,255,0,0.5)" }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/simulator")}
              className="flex items-center gap-3 px-8 py-4 rounded-xl font-black text-lg"
              style={{
                background: "linear-gradient(135deg, #aaff00, #77cc00)",
                color: "#050810",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                fontFamily: "Barlow Condensed, sans-serif",
                fontSize: 18,
              }}
            >
              <Play size={20} fill="currentColor" />
              Start Training
              <ChevronRight size={18} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
              className="flex items-center gap-2 px-6 py-4 rounded-xl font-bold text-base"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.15)",
                color: "rgba(255,255,255,0.8)",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                fontFamily: "Barlow Condensed, sans-serif",
                fontSize: 16,
              }}
            >
              Explore Features
            </motion.button>
          </div>
        </motion.div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="flex items-center gap-8 mt-16 flex-wrap justify-center"
        >
          {[
            { value: "20", label: "Cone Drills" },
            { value: "9", label: "Sports" },
            { value: "10", label: "Field Surfaces" },
            { value: "5", label: "Equipment Types" },
            { value: "4", label: "Progression Levels" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div
                style={{
                  fontFamily: "Barlow Condensed, sans-serif",
                  fontWeight: 900,
                  fontSize: 36,
                  color: "#aaff00",
                  lineHeight: 1,
                }}
              >
                {stat.value}
              </div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", letterSpacing: "0.12em", textTransform: "uppercase" }}>
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-20 px-6 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div
            style={{
              fontSize: 11,
              color: "#aaff00",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              fontWeight: 700,
              marginBottom: 8,
            }}
          >
            Platform Features
          </div>
          <h2
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 900,
              fontSize: "clamp(32px, 5vw, 52px)",
              color: "#ffffff",
              textTransform: "uppercase",
              letterSpacing: "-0.01em",
            }}
          >
            Everything You Need to Train Smarter
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              whileHover={{ y: -4, boxShadow: `0 8px 32px ${f.color}22` }}
              className="p-6 rounded-xl"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: `1px solid rgba(255,255,255,0.08)`,
                cursor: "default",
                transition: "all 0.25s ease",
              }}
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
                style={{ background: `${f.color}18`, color: f.color, border: `1px solid ${f.color}30` }}
              >
                {f.icon}
              </div>
              <h3
                style={{
                  fontFamily: "Barlow Condensed, sans-serif",
                  fontWeight: 800,
                  fontSize: 18,
                  color: "#ffffff",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  marginBottom: 8,
                }}
              >
                {f.title}
              </h3>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 1.6, fontFamily: "Inter, sans-serif" }}>
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── SPORTS SHOWCASE ── */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div
            style={{
              fontSize: 11,
              color: "#aaff00",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              fontWeight: 700,
              marginBottom: 8,
            }}
          >
            Multi-Sport Coverage
          </div>
          <h2
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 900,
              fontSize: "clamp(32px, 5vw, 52px)",
              color: "#ffffff",
              textTransform: "uppercase",
            }}
          >
            Built for Every Sport
          </h2>
        </motion.div>

        <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-3">
          {SPORTS.map((sport, i) => (
            <motion.div
              key={sport.name}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
              whileHover={{ scale: 1.08, y: -4 }}
              onClick={() => navigate("/simulator")}
              className="flex flex-col items-center gap-2 p-4 rounded-xl cursor-pointer"
              style={{
                background: `${sport.color}0d`,
                border: `1px solid ${sport.color}25`,
                transition: "all 0.2s ease",
              }}
            >
              <span style={{ fontSize: 28 }}>{sport.icon}</span>
              <div
                style={{
                  fontFamily: "Barlow Condensed, sans-serif",
                  fontWeight: 700,
                  fontSize: 11,
                  color: sport.color,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  textAlign: "center",
                }}
              >
                {sport.name}
              </div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)" }}>
                {sport.drills} drills
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── DRILL PREVIEW TABLE ── */}
      <section className="py-16 px-6 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <div
            style={{
              fontSize: 11,
              color: "#aaff00",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              fontWeight: 700,
              marginBottom: 8,
            }}
          >
            Drill Library Preview
          </div>
          <h2
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 900,
              fontSize: "clamp(28px, 4vw, 44px)",
              color: "#ffffff",
              textTransform: "uppercase",
            }}
          >
            20 Professional COD Drills
          </h2>
        </motion.div>

        <div
          className="rounded-xl overflow-hidden"
          style={{ border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <table className="w-full">
            <thead>
              <tr style={{ background: "rgba(170,255,0,0.06)", borderBottom: "1px solid rgba(170,255,0,0.15)" }}>
                {["Drill Name", "Sport", "Cones", "Direction Changes", "Est. Time"].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left"
                    style={{
                      fontSize: 11,
                      color: "rgba(170,255,0,0.7)",
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      fontWeight: 700,
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DRILLS_PREVIEW.map((drill, i) => (
                <motion.tr
                  key={drill.name}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  onClick={() => navigate("/simulator")}
                  className="cursor-pointer"
                  style={{
                    borderBottom: "1px solid rgba(255,255,255,0.05)",
                    background: i % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent",
                    transition: "background 0.15s ease",
                  }}
                  whileHover={{ background: "rgba(170,255,0,0.05)" } as any}
                >
                  <td className="px-4 py-3" style={{ color: "#ffffff", fontWeight: 600, fontSize: 14 }}>{drill.name}</td>
                  <td className="px-4 py-3" style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>{drill.sport}</td>
                  <td className="px-4 py-3" style={{ color: "#aaff00", fontSize: 13, fontWeight: 700 }}>{drill.cones}</td>
                  <td className="px-4 py-3" style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>{drill.cuts}</td>
                  <td className="px-4 py-3" style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>{drill.time}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          <div
            className="flex items-center justify-center py-4 cursor-pointer"
            style={{
              background: "rgba(170,255,0,0.04)",
              borderTop: "1px solid rgba(170,255,0,0.12)",
              color: "#aaff00",
              fontSize: 12,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
            onClick={() => navigate("/simulator")}
          >
            View All 20 Drills in Simulator →
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6 text-center relative">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at 50% 50%, rgba(170,255,0,0.06) 0%, transparent 70%)",
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
            style={{
              background: "rgba(170,255,0,0.08)",
              border: "1px solid rgba(170,255,0,0.25)",
              fontSize: 11,
              color: "#aaff00",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            <Award size={12} />
            Ready to Train?
          </div>
          <h2
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 900,
              fontSize: "clamp(36px, 6vw, 72px)",
              color: "#ffffff",
              textTransform: "uppercase",
              letterSpacing: "-0.01em",
              marginBottom: 16,
            }}
          >
            Build Your Perfect
            <br />
            <span style={{ color: "#aaff00" }}>Drill Session</span>
          </h2>
          <p
            style={{
              fontSize: 16,
              color: "rgba(255,255,255,0.45)",
              maxWidth: 480,
              margin: "0 auto 32px",
              fontFamily: "Inter, sans-serif",
            }}
          >
            Select a drill, place your equipment, set your field, and simulate the full session — all in one place.
          </p>
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(170,255,0,0.5)" }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/simulator")}
            className="inline-flex items-center gap-3 px-10 py-5 rounded-xl font-black"
            style={{
              background: "linear-gradient(135deg, #aaff00, #77cc00)",
              color: "#050810",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              fontFamily: "Barlow Condensed, sans-serif",
              fontSize: 20,
            }}
          >
            <Target size={22} />
            Open Simulator
            <ChevronRight size={20} />
          </motion.button>
        </motion.div>
      </section>

      {/* ── FOOTER ── */}
      <footer
        className="py-6 px-6 text-center"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
      >
        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.25)", letterSpacing: "0.1em" }}>
          CONE DRILL BUILDER · CHANGE OF DIRECTION SIMULATOR · ALL SPORTS
        </p>
      </footer>
    </div>
  );
}
