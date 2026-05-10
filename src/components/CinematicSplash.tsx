"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useAppContext } from "@/context/AppContext";

const DUST = Array.from({ length: 50 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 2.2 + 0.4,
  delay: Math.random() * 3,
  dur: Math.random() * 7 + 6,
  op: Math.random() * 0.6 + 0.2,
}));

type Phase = "enter" | "hold" | "exit";

export default function CinematicSplash() {
  const { setAppState } = useAppContext();
  const [phase, setPhase] = useState<Phase>("enter");

  useEffect(() => {
    // enter → hold after 400ms (image fades in)
    const t1 = setTimeout(() => setPhase("hold"), 400);
    // hold → exit after 3.4s
    const t2 = setTimeout(() => setPhase("exit"), 3400);
    // exit → profileSelection after 4.2s (after fade-out completes)
    const t3 = setTimeout(() => setAppState("profileSelection"), 4200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [setAppState]);

  return (
    <div className="fixed inset-0 overflow-hidden bg-black">

      {/* ── Fullscreen Heli photo — slow Ken-Burns zoom ── */}
      <motion.div
        initial={{ scale: 1.12, opacity: 0 }}
        animate={{
          scale: phase === "exit" ? 1.18 : 1.05,
          opacity: phase === "enter" ? 0 : phase === "hold" ? 1 : 0,
        }}
        transition={{
          scale: { duration: phase === "exit" ? 1 : 4, ease: "easeOut" },
          opacity: { duration: phase === "enter" ? 0.8 : 0.9, ease: "easeInOut" },
        }}
        className="absolute inset-0"
      >
        <Image
          src="/photos/heli1.jpeg"
          alt=""
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
      </motion.div>

      {/* ── Cinematic gradient layers ── */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/75 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

      {/* ── Emotional purple bloom from center ── */}
      <motion.div
        animate={{
          opacity: phase === "hold" ? [0.25, 0.45, 0.25] : 0,
          scale: [1, 1.08, 1],
        }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(140,60,240,0.35) 0%, transparent 65%)" }}
      />

      {/* ── Cosmic dust particles ── */}
      {DUST.map((p) => (
        <motion.div
          key={p.id}
          animate={{ opacity: [0, p.op, 0], y: [-20, 20, -20] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
          className="absolute rounded-full bg-white pointer-events-none"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
          }}
        />
      ))}

      {/* ── Typography — centered ── */}
      <motion.div
        initial={{ opacity: 0, y: 24, filter: "blur(12px)" }}
        animate={{
          opacity: phase === "hold" ? 1 : 0,
          y: phase === "hold" ? 0 : 24,
          filter: phase === "hold" ? "blur(0px)" : "blur(12px)",
        }}
        transition={{ duration: 1.1, ease: "easeOut", delay: 0.3 }}
        className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none px-8"
      >
        <p className="text-[9px] tracking-[0.7em] text-white/40 uppercase font-light">
          Our Private Universe
        </p>
        <h1
          className="text-5xl font-extralight tracking-[0.3em] text-white uppercase text-center"
          style={{
            textShadow: "0 0 60px rgba(200,140,255,0.7), 0 0 120px rgba(120,60,220,0.4)",
          }}
        >
          Heli Baby
        </h1>
        <p className="text-[9px] tracking-[0.45em] text-white/30 uppercase font-light mt-1">
          Secure · Emotional · Infinite
        </p>

        {/* Thin animated loading line */}
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: "72px", opacity: 0.5 }}
          transition={{ duration: 2.4, ease: "easeInOut", delay: 0.6 }}
          className="h-px bg-gradient-to-r from-transparent via-purple-300 to-transparent mt-5"
        />
      </motion.div>

      {/* ── Exit black curtain ── */}
      <AnimatePresence>
        {phase === "exit" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.85, ease: "easeInOut" }}
            className="fixed inset-0 bg-black z-50 pointer-events-none"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
