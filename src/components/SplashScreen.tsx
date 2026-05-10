"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppContext } from "@/context/AppContext";
import Image from "next/image";

const PARTICLES = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 2.5 + 0.5,
  delay: Math.random() * 4,
  duration: Math.random() * 6 + 6,
}));

export default function SplashScreen() {
  const { setAppState } = useAppContext();
  const [phase, setPhase] = useState<"entering" | "visible" | "exiting">("entering");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("visible"), 300);
    const t2 = setTimeout(() => {
      setPhase("exiting");
      setTimeout(() => setAppState("locked"), 800);
    }, 3800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [setAppState]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#020207]">
      {/* Cinematic background image */}
      <motion.div
        initial={{ scale: 1.12, opacity: 0 }}
        animate={{ scale: phase === "exiting" ? 1.18 : 1.06, opacity: phase === "entering" ? 0 : 0.55 }}
        transition={{ duration: phase === "entering" ? 1.6 : 4, ease: "easeOut" }}
        className="absolute inset-0"
      >
        <Image
          src="/photos/heli1.jpeg"
          alt=""
          fill
          className="object-cover object-center"
          priority
        />
      </motion.div>

      {/* Deep layered overlays for cinematic depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#020207]/80 via-[#020207]/40 to-[#020207]/90" />
      <div className="absolute inset-0 bg-gradient-to-tr from-[#0a0020]/60 via-transparent to-[#000818]/60" />

      {/* Emotional light bloom */}
      <motion.div
        animate={{ opacity: [0.15, 0.35, 0.15], scale: [1, 1.1, 1] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(120,80,255,0.3) 0%, transparent 70%)" }}
      />

      {/* Floating cosmic particles */}
      {PARTICLES.map(p => (
        <motion.div
          key={p.id}
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, 0.8, 0], y: -40 }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
          className="absolute rounded-full bg-white"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
          }}
        />
      ))}

      {/* Core content */}
      <div className="relative z-10 flex flex-col items-center gap-6 select-none">
        <motion.div
          initial={{ opacity: 0, y: 30, filter: "blur(20px)" }}
          animate={{ opacity: phase === "entering" ? 0 : 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.4, ease: "easeOut", delay: 0.2 }}
          className="flex flex-col items-center gap-3"
        >
          <p className="text-[10px] text-white/30 tracking-[0.5em] uppercase font-light">Private Universe</p>
          <h1
            className="text-5xl font-extralight tracking-[0.25em] uppercase text-white"
            style={{ textShadow: "0 0 60px rgba(180,120,255,0.5), 0 0 120px rgba(100,60,200,0.3)" }}
          >
            Heli Baby
          </h1>
          <p className="text-[10px] text-white/20 tracking-[0.4em] uppercase font-light">Secure Emotional Link</p>
        </motion.div>

        {/* Cinematic loading bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === "entering" ? 0 : 0.6 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="w-32 h-[1px] bg-white/10 rounded-full overflow-hidden mt-4"
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 2.8, ease: "easeInOut", delay: 0.8 }}
            className="h-full bg-gradient-to-r from-purple-400/60 to-white/40 rounded-full"
          />
        </motion.div>
      </div>

      {/* Exit vignette */}
      <AnimatePresence>
        {phase === "exiting" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-[#020207] z-20"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
