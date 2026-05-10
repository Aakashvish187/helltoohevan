"use client";

import React, { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Delete } from "lucide-react";
import { useAppContext } from "@/context/AppContext";

// Minimal floating orbs — no stars, no photos, pure atmosphere
const ORBS = [
  { id: 0, x: 15, y: 20, size: 180, opacity: 0.06, duration: 14, delay: 0 },
  { id: 1, x: 75, y: 65, size: 240, opacity: 0.05, duration: 18, delay: 3 },
  { id: 2, x: 50, y: 85, size: 120, opacity: 0.07, duration: 12, delay: 1.5 },
  { id: 3, x: 85, y: 15, size: 160, opacity: 0.04, duration: 20, delay: 5 },
];

const KEYPAD = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["", "0", "⌫"],
];

export default function LockScreen() {
  const { unlockMain } = useAppContext();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);
  const [ripple, setRipple] = useState<string | null>(null);

  const verifyPin = useCallback(
    (p: string) => {
      if (p === "1816") {
        setSuccess(true);
        // brief success bloom, then unlock
        setTimeout(() => unlockMain(), 700);
      } else if (p === "0000") {
        window.location.href = "https://www.youtube.com/";
      } else if (p === "1111") {
        window.location.href =
          "https://www.myntra.com/?utm_source=dms_google&utm_medium=dms_searchbrand_cpc";
      } else {
        setError(true);
        setTimeout(() => {
          setError(false);
          setPin("");
        }, 650);
      }
    },
    [unlockMain]
  );

  const handleKey = useCallback(
    (val: string) => {
      if (success || error) return;
      if (val === "⌫") {
        setPin((p) => p.slice(0, -1));
        return;
      }
      if (pin.length >= 4) return;
      const next = pin + val;
      setPin(next);
      setRipple(val);
      setTimeout(() => setRipple(null), 300);
      if (next.length === 4) {
        setTimeout(() => verifyPin(next), 180);
      }
    },
    [pin, success, error, verifyPin]
  );

  // Hardware keyboard support
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") handleKey(e.key);
      if (e.key === "Backspace") handleKey("⌫");
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleKey]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-between bg-black overflow-hidden select-none">
      {/* ── Subtle ambient orbs (pure CSS-like glow, no photo) ── */}
      {ORBS.map((o) => (
        <motion.div
          key={o.id}
          animate={{ scale: [1, 1.15, 1], opacity: [o.opacity * 0.6, o.opacity, o.opacity * 0.6] }}
          transition={{ duration: o.duration, delay: o.delay, repeat: Infinity, ease: "easeInOut" }}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${o.x}%`,
            top: `${o.y}%`,
            width: o.size,
            height: o.size,
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(circle, rgba(180,100,255,1) 0%, rgba(120,60,200,0.3) 40%, transparent 70%)",
          }}
        />
      ))}

      {/* ── Micro-particles ── */}
      {Array.from({ length: 24 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 1.5 + 0.5,
        delay: Math.random() * 8,
        dur: Math.random() * 10 + 8,
        op: Math.random() * 0.25 + 0.05,
      })).map((p) => (
        <motion.div
          key={p.id}
          animate={{ opacity: [0, p.op, 0], y: [0, -30, 0] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
          className="absolute rounded-full bg-purple-300 pointer-events-none"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
        />
      ))}

      {/* ── TOP SECTION: Branding ── */}
      <div className="flex flex-col items-center pt-[14vh]">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="flex flex-col items-center gap-2"
        >
          {/* Glowing lock pulse */}
          <motion.div
            animate={{
              boxShadow: [
                "0 0 0px rgba(180,100,255,0)",
                "0 0 28px rgba(180,100,255,0.45)",
                "0 0 0px rgba(180,100,255,0)",
              ],
            }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-14 h-14 rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-xl flex items-center justify-center mb-5"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-white/50">
              <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </motion.div>
        </motion.div>
      </div>

      {/* ── MIDDLE: PIN dots + shake ── */}
      <motion.div
        animate={error ? { x: [0, -12, 12, -10, 10, -6, 6, 0] } : {}}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        className="flex flex-col items-center gap-10"
      >
        {/* Dot indicators */}
        <div className="flex items-center gap-5">
          {[0, 1, 2, 3].map((i) => {
            const filled = pin.length > i;
            const isErr = error && filled;
            const isOk = success && filled;
            return (
              <motion.div
                key={i}
                animate={
                  isOk
                    ? { scale: [1, 1.4, 1], backgroundColor: "#a78bfa" }
                    : isErr
                    ? { scale: [1, 1.2, 1] }
                    : {}
                }
                transition={{ duration: 0.35 }}
                className={`rounded-full transition-all duration-200 ${
                  filled
                    ? isErr
                      ? "w-3.5 h-3.5 bg-red-400"
                      : isOk
                      ? "w-3.5 h-3.5 bg-violet-300"
                      : "w-3.5 h-3.5 bg-white"
                    : "w-3 h-3 border border-white/20 bg-transparent"
                }`}
                style={
                  filled && !isErr
                    ? { boxShadow: isOk ? "0 0 14px rgba(167,139,250,0.9)" : "0 0 8px rgba(255,255,255,0.6)" }
                    : isErr
                    ? { boxShadow: "0 0 12px rgba(248,113,113,0.8)" }
                    : {}
                }
              />
            );
          })}
        </div>

        {/* Error label */}
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-[10px] text-red-400/80 tracking-[0.35em] uppercase absolute mt-20"
            >
              Access Denied
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ── BOTTOM: Keypad ── */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
        className="w-full max-w-[300px] px-6 pb-[10vh] flex flex-col gap-3"
      >
        {KEYPAD.map((row, ri) => (
          <div key={ri} className="grid grid-cols-3 gap-3">
            {row.map((key, ki) => {
              if (!key) return <div key={ki} />;
              const isDelete = key === "⌫";
              return (
                <motion.button
                  key={ki}
                  whileTap={{ scale: 0.87, backgroundColor: "rgba(255,255,255,0.1)" }}
                  onClick={() => handleKey(key)}
                  className={`relative h-[68px] rounded-2xl flex items-center justify-center transition-all duration-200 ${
                    isDelete
                      ? "bg-transparent text-white/35 hover:text-white/60"
                      : "bg-white/[0.06] border border-white/[0.07] backdrop-blur-md hover:bg-white/[0.10] hover:border-white/[0.13]"
                  }`}
                  style={
                    !isDelete && ripple === key
                      ? { boxShadow: "inset 0 0 20px rgba(180,100,255,0.15)" }
                      : {}
                  }
                >
                  {isDelete ? (
                    <Delete className="w-5 h-5" />
                  ) : (
                    <span className="text-[22px] font-extralight text-white tracking-wider">{key}</span>
                  )}
                </motion.button>
              );
            })}
          </div>
        ))}

        <p className="text-center text-[9px] text-white/12 tracking-[0.35em] uppercase mt-3">
          Encrypted · Private · Secure
        </p>
      </motion.div>

      {/* ── Success bloom flash ── */}
      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.5, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="fixed inset-0 z-50 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at 50% 60%, rgba(167,139,250,0.5) 0%, transparent 65%)",
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
