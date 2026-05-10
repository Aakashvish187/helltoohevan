"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, ArrowRight } from "lucide-react";
import { useAppContext, UserProfile } from "@/context/AppContext";
import Image from "next/image";

const PARTICLES = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 2 + 0.5,
  delay: Math.random() * 5,
  duration: Math.random() * 8 + 8,
}));

export default function ProfileSelection() {
  const { setCurrentUser, setAppState } = useAppContext();
  const [aakashImage, setAakashImage] = useState<string | null>(null);
  const [heliImage] = useState<string>("/photos/heli1.jpeg");
  const [selecting, setSelecting] = useState<UserProfile>(null);
  const aakashInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const aImage = localStorage.getItem("aakashImage");
    if (aImage) setAakashImage(aImage);
  }, []);

  const handleAakashImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const b64 = reader.result as string;
        setAakashImage(b64);
        localStorage.setItem("aakashImage", b64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectProfile = (profile: UserProfile) => {
    setSelecting(profile);
    setTimeout(() => {
      setCurrentUser(profile);
      setAppState("main");
    }, 1200);
  };

  return (
    <div className="relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#02020a]">
      
      {/* Cinematic full-bleed background using heli2 */}
      <motion.div
        initial={{ scale: 1.15 }}
        animate={{ scale: 1.05 }}
        transition={{ duration: 15, ease: "linear", repeat: Infinity, repeatType: "reverse" }}
        className="absolute inset-0 opacity-40"
      >
        <Image src="/photos/heli2.jpeg" alt="" fill className="object-cover object-center" />
      </motion.div>
      <div className="absolute inset-0 bg-[#02020a]/60" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#02020a]/90 via-transparent to-[#02020a]/90" />

      {/* Floating particles */}
      {PARTICLES.map(p => (
        <motion.div
          key={p.id}
          animate={{ opacity: [0, 0.4, 0], y: [-30, 30] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
          className="absolute rounded-full bg-rose-200 pointer-events-none"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
        />
      ))}

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: selecting ? 0 : 1, y: selecting ? -20 : 0 }}
        transition={{ duration: 1 }}
        className="relative z-10 mb-10 text-center"
      >
        <h1 className="text-2xl font-light tracking-[0.15em] text-white/90">Select Profile</h1>
        <div className="h-[1px] w-12 bg-white/10 mx-auto mt-4" />
      </motion.div>

      {/* Cards */}
      <div className="relative z-10 flex flex-col gap-6 w-full max-w-xs px-8 items-center justify-center">
        
        {/* Aakash Card */}
        <AnimatePresence>
          {selecting !== "Heli" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: selecting === "Aakash" ? 1.05 : 1 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.8, type: "spring", bounce: 0.15 }}
              onClick={() => !selecting && handleSelectProfile("Aakash")}
              className="relative w-full aspect-[4/5.2] rounded-[40px] overflow-hidden cursor-pointer group glass-romantic"
            >
              <div className="absolute inset-0 bg-[#0a0a0f]" />
              {aakashImage ? (
                <img src={aakashImage} alt="Aakash" className="absolute inset-0 w-full h-full object-cover opacity-60 transition-transform duration-[3s] group-hover:scale-110" />
              ) : (
                <Image
                  src="/photos/aakash1.png"
                  alt="Aakash"
                  fill
                  className="object-cover object-center opacity-60 transition-transform duration-[3s] group-hover:scale-110"
                />
              )}
              
              {/* Aura Glow */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              <div className="absolute inset-0 opacity-40 group-hover:opacity-100 transition-opacity duration-700"
                style={{ background: "radial-gradient(circle at 50% 100%, rgba(56,189,248,0.3) 0%, transparent 70%)" }} />
              
              <div className="absolute inset-0 border border-white/5 rounded-[40px]" />
              
              <div className="absolute bottom-0 left-0 right-0 p-8 flex flex-col gap-1">
                <p className="text-[10px] text-sky-400/60 tracking-[0.3em] uppercase font-light">The Soul</p>
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-light text-white tracking-widest">Aakash</h2>
                  <div className="h-10 w-10 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                    <ArrowRight className="h-4 w-4 text-white/50" />
                  </div>
                </div>
              </div>
              
              <button
                onClick={(e) => { e.stopPropagation(); aakashInputRef.current?.click(); }}
                className="absolute top-6 right-6 h-10 w-10 rounded-full bg-black/40 backdrop-blur-xl border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors z-10"
              >
                <Camera className="h-4 w-4 text-white/40" />
              </button>
              <input type="file" ref={aakashInputRef} onChange={handleAakashImageUpload} className="hidden" accept="image/*" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Heli Card */}
        <AnimatePresence>
          {selecting !== "Aakash" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: selecting === "Heli" ? 1.05 : 1 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.8, type: "spring", bounce: 0.15 }}
              onClick={() => !selecting && handleSelectProfile("Heli")}
              className="relative w-full aspect-[4/5.2] rounded-[40px] overflow-hidden cursor-pointer group glass-romantic"
            >
              <div className="absolute inset-0 bg-[#0f0a0a]" />
              <Image
                src="/photos/heli1.jpeg"
                alt="Heli"
                fill
                className="object-cover object-center opacity-60 transition-transform duration-[3s] group-hover:scale-110"
              />
              
              {/* Aura Glow */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              <div className="absolute inset-0 opacity-40 group-hover:opacity-100 transition-opacity duration-700"
                style={{ background: "radial-gradient(circle at 50% 100%, rgba(244,114,182,0.3) 0%, transparent 70%)" }} />
              
              <div className="absolute inset-0 border border-white/5 rounded-[40px]" />
              
              <div className="absolute bottom-0 left-0 right-0 p-8 flex flex-col gap-1">
                <p className="text-[10px] text-rose-400/60 tracking-[0.3em] uppercase font-light">The Heart</p>
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-light text-white tracking-widest">Heli</h2>
                  <div className="h-10 w-10 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                    <ArrowRight className="h-4 w-4 text-white/50" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Selection transition bloom */}
      <AnimatePresence>
        {selecting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="fixed inset-0 z-50 pointer-events-none"
            style={{
              background: selecting === "Heli"
                ? "radial-gradient(circle at 50% 50%, rgba(244,114,182,0.6) 0%, transparent 70%)"
                : "radial-gradient(circle at 50% 50%, rgba(56,189,248,0.5) 0%, transparent 70%)"
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
