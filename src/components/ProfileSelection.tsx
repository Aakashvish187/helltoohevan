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
    <div className="relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#020207]">
      
      {/* Cinematic full-bleed background using heli2 */}
      <motion.div
        initial={{ scale: 1.1 }}
        animate={{ scale: 1.05 }}
        transition={{ duration: 10, ease: "linear", repeat: Infinity, repeatType: "reverse" }}
        className="absolute inset-0"
      >
        <Image src="/photos/heli2.jpeg" alt="" fill className="object-cover object-center" />
      </motion.div>
      <div className="absolute inset-0 bg-[#020207]/70" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#020207]/80 via-[#020207]/30 to-[#020207]/80" />

      {/* Floating cosmic particles */}
      {PARTICLES.map(p => (
        <motion.div
          key={p.id}
          animate={{ opacity: [0, 0.6, 0], y: [-20, 20] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
          className="absolute rounded-full bg-white pointer-events-none"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
        />
      ))}

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: selecting ? 0 : 1, y: selecting ? -20 : 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 mb-8 text-center"
      >
        <p className="text-[9px] text-white/30 tracking-[0.5em] uppercase mb-2">Private Universe</p>
        <h1 className="text-3xl font-extralight tracking-[0.25em] text-white uppercase">Select Your Space</h1>
      </motion.div>

      {/* Cards */}
      <div className="relative z-10 flex flex-col gap-5 w-full max-w-xs px-6 items-center justify-center">
        
        {/* Aakash Card */}
        <AnimatePresence>
          {selecting !== "Heli" && (
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0, scale: selecting === "Aakash" ? 1.06 : 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.7, type: "spring", bounce: 0.2 }}
              onClick={() => !selecting && handleSelectProfile("Aakash")}
              className="relative w-full max-w-[280px] aspect-[3/4] rounded-3xl overflow-hidden cursor-pointer group"
            >
              {/* Aakash has custom upload or gradient placeholder */}
              {aakashImage ? (
                <img src={aakashImage} alt="Aakash" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              ) : (
                <Image
                  src="/photos/aakash1.png"
                  alt="Aakash"
                  fill
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
              )}
              {/* Glass overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#020207]/90 via-[#020207]/20 to-transparent" />
              <div className="absolute inset-0 border border-cyan-500/20 rounded-3xl group-hover:border-cyan-400/40 transition-all duration-500" />
              {/* Glow on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl"
                style={{ boxShadow: "inset 0 0 60px rgba(0,200,255,0.08)" }} />
              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[9px] text-cyan-400/60 tracking-[0.4em] uppercase mb-1">Node Alpha</p>
                    <h2 className="text-2xl font-light text-white tracking-wider">Aakash</h2>
                  </div>
                  <div className="h-10 w-10 rounded-full border border-white/10 bg-white/5 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-x-2 group-hover:translate-x-0">
                    <ArrowRight className="h-4 w-4 text-white" />
                  </div>
                </div>
              </div>
              {/* Upload button */}
              <button
                onClick={(e) => { e.stopPropagation(); aakashInputRef.current?.click(); }}
                className="absolute top-4 right-4 h-9 w-9 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors z-10"
              >
                <Camera className="h-3.5 w-3.5 text-white/60" />
              </button>
              <input type="file" ref={aakashInputRef} onChange={handleAakashImageUpload} className="hidden" accept="image/*" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Heli Card — uses heli1.jpeg */}
        <AnimatePresence>
          {selecting !== "Aakash" && (
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0, scale: selecting === "Heli" ? 1.06 : 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.7, type: "spring", bounce: 0.2 }}
              onClick={() => !selecting && handleSelectProfile("Heli")}
              className="relative w-full max-w-[280px] aspect-[3/4] rounded-3xl overflow-hidden cursor-pointer group"
            >
              <Image
                src="/photos/heli1.jpeg"
                alt="Heli"
                fill
                className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              {/* Glass overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#020207]/90 via-[#1a0030]/20 to-transparent" />
              <div className="absolute inset-0 border border-purple-500/20 rounded-3xl group-hover:border-purple-400/50 transition-all duration-500" />
              {/* Ambient glow */}
              <motion.div
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute inset-0 rounded-3xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                style={{ boxShadow: "inset 0 0 80px rgba(200,100,255,0.12)" }}
              />
              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[9px] text-purple-300/60 tracking-[0.4em] uppercase mb-1">Node Beta</p>
                    <h2 className="text-2xl font-light text-white tracking-wider">Heli</h2>
                  </div>
                  <div className="h-10 w-10 rounded-full border border-white/10 bg-white/5 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-x-2 group-hover:translate-x-0">
                    <ArrowRight className="h-4 w-4 text-white" />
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
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 0.8, 0], scale: [0.5, 2, 4] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="fixed inset-0 z-50 pointer-events-none"
            style={{
              background: selecting === "Heli"
                ? "radial-gradient(circle at 50% 50%, rgba(180,100,255,0.5) 0%, transparent 60%)"
                : "radial-gradient(circle at 50% 50%, rgba(0,200,255,0.4) 0%, transparent 60%)"
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
