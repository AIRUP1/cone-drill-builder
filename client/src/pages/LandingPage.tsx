// ============================================================
// LandingPage — Cone Drill Builder
// Sports Command Center landing experience
// Hero → Stats → Features → Sports → Pricing CTA
// ============================================================

import { motion } from "framer-motion";
import { useLocation } from "wouter";
import {
  Play, Zap, Layers, TrendingUp, Video, Share2,
  ChevronRight, Target, Activity, Award, Crown, Loader2
} from "lucide-react";
import { useState } from "react";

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
    desc: "Encode your entire drill setup — field, equipment, lighting — into a single URL for instant sharing with your team.",
  },
];

const STATS = [
  { value: "20", label: "CONE DRILLS" },
  { value: "9", label: "SPORTS" },
  { value: "10", label: "FIELD SURFACES" },
  { value: "5", label: "EQUIPMENT TYPES" },
  { value: "4", label: "PROGRESSION LEVELS" },
];

export default function LandingPage() {
  const [, navigate] = useLocation();
  const [launching, setLaunching] = useState(false);

  const handleLaunch = () => {
    setLaunching(true);
    setTimeout(() => navigate("/simulator"), 900);
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] text-white overflow-x-hidden">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#aaff00] rounded flex items-center justify-center">
            <Target size={16} className="text-black" />
          </div>
          <div>
            <div className="font-black text-sm tracking-wider" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
              CONE DRILL BUILDER
            </div>
            <div className="text-gray-500 text-[10px] tracking-widest">CHANGE OF DIRECTION SIMULATOR</div>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm text-gray-400">
          <span className="text-white font-medium">20 Drills · 9 Sports · AI Powered</span>
        </div>
        <button
          onClick={handleLaunch}
          disabled={launching}
          className="flex items-center gap-2 bg-[#aaff00] text-black font-bold text-sm px-4 py-2 rounded-lg hover:bg-[#ccff44] transition-all active:scale-95 disabled:opacity-80"
        >
          {launching ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Play size={14} />
          )}
          {launching ? "LAUNCHING..." : "LAUNCH SIMULATOR"}
        </button>
      </nav>

      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center text-center px-4 pt-20 pb-16 overflow-hidden">
        {/* Grid background */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "linear-gradient(rgba(170,255,0,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(170,255,0,0.3) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 inline-flex items-center gap-2 bg-[#aaff00]/10 border border-[#aaff00]/30 rounded-full px-4 py-1.5 mb-8"
        >
          <Activity size={14} className="text-[#aaff00]" />
          <span className="text-[#aaff00] text-xs font-semibold tracking-widest uppercase">Elite Sports Training Platform</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative z-10 text-6xl md:text-8xl font-black tracking-tight leading-none mb-6"
          style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
        >
          CONE DRILL
          <br />
          <span className="text-[#aaff00]">BUILDER</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="relative z-10 text-gray-400 text-lg md:text-xl max-w-2xl mb-10"
        >
          Design, simulate, and analyze change-of-direction drills across every sport.
          AI-powered video analysis, animated athlete simulation, and elite progression plans.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="relative z-10 flex flex-col sm:flex-row gap-4"
        >
          <button
            onClick={handleLaunch}
            disabled={launching}
            className="relative flex items-center justify-center gap-2 bg-[#aaff00] text-black font-black text-base px-8 py-4 rounded-xl hover:bg-[#ccff44] transition-all active:scale-95 shadow-[0_0_30px_rgba(170,255,0,0.4)] disabled:opacity-90 overflow-hidden"
          >
            {launching && (
              <motion.div
                className="absolute inset-0 bg-[#aaff00]"
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              {launching ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Play size={18} />
              )}
              {launching ? "LAUNCHING..." : "START TRAINING"}
              {!launching && <ChevronRight size={18} />}
            </span>
          </button>
          <button
            onClick={() => navigate("/pricing")}
            className="flex items-center justify-center gap-2 border border-white/20 text-white font-bold text-base px-8 py-4 rounded-xl hover:border-white/40 hover:bg-white/5 transition-all"
          >
            <Crown size={18} className="text-yellow-400" />
            VIEW PRICING
          </button>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="relative z-10 flex flex-wrap justify-center gap-8 mt-16"
        >
          {STATS.map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-3xl font-black text-[#aaff00]" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
                {stat.value}
              </div>
              <div className="text-gray-500 text-xs tracking-widest">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="px-4 py-16 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-black tracking-tight mb-3" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
            EVERYTHING YOU NEED
          </h2>
          <p className="text-gray-400">Built for coaches, athletes, and trainers who demand more.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="bg-white/5 border border-white/10 rounded-xl p-5 hover:border-white/20 transition-all"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
                style={{ backgroundColor: f.color + "20", color: f.color }}
              >
                {f.icon}
              </div>
              <h3 className="font-bold text-sm mb-1">{f.title}</h3>
              <p className="text-gray-400 text-xs leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Sports */}
      <section className="px-4 py-16 bg-white/3 border-y border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-4xl font-black tracking-tight mb-3" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
              EVERY SPORT. EVERY DRILL.
            </h2>
            <p className="text-gray-400">Sport-specific field surfaces auto-switch with each drill.</p>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-9 gap-3">
            {SPORTS.map((sport, i) => (
              <motion.button
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate("/simulator")}
                className="flex flex-col items-center gap-2 p-3 rounded-xl border border-white/10 hover:border-white/30 bg-white/5 hover:bg-white/10 transition-all group"
              >
                <span className="text-2xl">{sport.icon}</span>
                <span className="text-xs font-semibold text-gray-400 group-hover:text-white transition-colors">
                  {sport.name}
                </span>
                <span className="text-[10px] font-bold" style={{ color: sport.color }}>
                  {sport.drills} drills
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing CTA */}
      <section className="px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 bg-yellow-400/10 border border-yellow-400/30 rounded-full px-4 py-1.5 mb-6">
            <Award size={14} className="text-yellow-400" />
            <span className="text-yellow-400 text-xs font-semibold tracking-widest uppercase">Pro & Elite Plans Available</span>
          </div>
          <h2 className="text-5xl font-black tracking-tight mb-4" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
            READY TO TRAIN
            <br />
            <span className="text-[#aaff00]">LIKE A PRO?</span>
          </h2>
          <p className="text-gray-400 mb-8">
            Unlock the full drill library, AI video analysis, equipment overlays, and elite progression plans.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate("/simulator")}
              className="flex items-center justify-center gap-2 bg-[#aaff00] text-black font-black px-8 py-4 rounded-xl hover:bg-[#ccff44] transition-all active:scale-95"
            >
              <Play size={18} />
              START FREE
            </button>
            <button
              onClick={() => navigate("/pricing")}
              className="flex items-center justify-center gap-2 border border-yellow-400/50 text-yellow-400 font-bold px-8 py-4 rounded-xl hover:bg-yellow-400/10 transition-all"
            >
              <Crown size={18} />
              SEE PRICING
            </button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-gray-500 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-[#aaff00] rounded flex items-center justify-center">
            <Target size={12} className="text-black" />
          </div>
          <span>Cone Drill Builder — Change of Direction Simulator</span>
        </div>
        <div className="flex items-center gap-6">
          <button onClick={() => navigate("/simulator")} className="hover:text-white transition-colors">Simulator</button>
          <button onClick={() => navigate("/pricing")} className="hover:text-white transition-colors">Pricing</button>
        </div>
      </footer>
    </div>
  );
}
