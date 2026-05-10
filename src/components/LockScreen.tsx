"use client";

import React, { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Delete, Lock } from "lucide-react";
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
      {/* ── Minimal Ambient Orbs ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ 
            opacity: [0.03, 0.08, 0.03],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 -left-20 w-[400px] h-[400px] rounded-full blur-[100px]"
          style={{ background: "rgba(244,114,182,0.15)" }}
        />
        <motion.div
          animate={{ 
            opacity: [0.02, 0.06, 0.02],
            scale: [1.1, 1, 1.1]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-1/4 -right-20 w-[500px] h-[500px] rounded-full blur-[120px]"
          style={{ background: "rgba(56,189,248,0.1)" }}
        />
      </div>

      {/* ── TOP SECTION: Branding ── */}
      <div className="flex flex-col items-center pt-[18vh]">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="flex flex-col items-center gap-6"
        >
          <div className="w-12 h-12 rounded-full border border-white/5 bg-white/[0.02] flex items-center justify-center">
            <Lock className="h-5 w-5 text-white/20" />
          </div>
          <div className="h-1 w-8 rounded-full bg-white/5" />
        </motion.div>
      </div>

      {/* ── MIDDLE: PIN dots ── */}
      <motion.div
        animate={error ? { x: [0, -12, 12, -10, 10, -6, 6, 0] } : {}}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        className="flex flex-col items-center gap-10"
      >
        <div className="flex items-center gap-6">
          {[0, 1, 2, 3].map((i) => {
            const filled = pin.length > i;
            const isErr = error && filled;
            const isOk = success && filled;
            return (
              <motion.div
                key={i}
                animate={
                  isOk
                    ? { scale: [1, 1.5, 1], backgroundColor: "#f472b6" }
                    : isErr
                    ? { scale: [1, 1.2, 1] }
                    : filled 
                    ? { scale: [0.8, 1.1, 1] }
                    : {}
                }
                transition={{ duration: 0.3 }}
                className={`rounded-full transition-all duration-300 ${
                  filled
                    ? isErr
                      ? "w-3 h-3 bg-red-400"
                      : isOk
                      ? "w-3 h-3 bg-pink-400"
                      : "w-3 h-3 bg-white/80"
                    : "w-2.5 h-2.5 border border-white/20 bg-transparent"
                }`}
                style={
                  filled && !isErr
                    ? { boxShadow: isOk ? "0 0 20px rgba(244,114,182,0.8)" : "0 0 10px rgba(255,255,255,0.4)" }
                    : isErr
                    ? { boxShadow: "0 0 15px rgba(248,113,113,0.6)" }
                    : {}
                }
              />
            );
          })}
        </div>
      </motion.div>

      {/* ── BOTTOM: Keypad ── */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut", delay: 0.4 }}
        className="w-full max-w-[320px] px-8 pb-[8vh] flex flex-col gap-6"
      >
        {KEYPAD.map((row, ri) => (
          <div key={ri} className="grid grid-cols-3 gap-4">
            {row.map((key, ki) => {
              if (!key) return <div key={ki} />;
              const isDelete = key === "⌫";
              return (
                <motion.button
                  key={ki}
                  whileTap={{ scale: 0.9, backgroundColor: "rgba(255,255,255,0.05)" }}
                  onClick={() => handleKey(key)}
                  className={`relative h-[72px] rounded-full flex items-center justify-center transition-all duration-300 ${
                    isDelete
                      ? "bg-transparent text-white/20"
                      : "bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.05]"
                  }`}
                >
                  {isDelete ? (
                    <Delete className="w-5 h-5" />
                  ) : (
                    <span className="text-2xl font-light text-white/80 tracking-widest">{key}</span>
                  )}
                </motion.button>
              );
            })}
          </div>
        ))}
      </motion.div>

      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.4, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="fixed inset-0 z-50 pointer-events-none bg-white"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
