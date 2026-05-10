"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Story } from "@/hooks/useStories";

interface StoryViewerProps {
  stories: Story[];
  initialIndex?: number;
  userName: string;
  userPhoto?: string;
  onClose: () => void;
  themeColor: string;
}

const STORY_DURATION = 5000; // 5s per story

export default function StoryViewer({
  stories,
  initialIndex = 0,
  userName,
  userPhoto,
  onClose,
  themeColor,
}: StoryViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);
  const longPressRef = useRef<NodeJS.Timeout | null>(null);

  const currentStory = stories[currentIndex];
  const totalStories = stories.length;

  const goNext = useCallback(() => {
    if (currentIndex < totalStories - 1) {
      setCurrentIndex((i) => i + 1);
      setProgress(0);
      setLoaded(false);
      elapsedRef.current = 0;
    } else {
      onClose();
    }
  }, [currentIndex, totalStories, onClose]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setProgress(0);
      setLoaded(false);
      elapsedRef.current = 0;
    }
  }, [currentIndex]);

  // Progress ticker
  useEffect(() => {
    if (!loaded || paused) return;

    startTimeRef.current = Date.now() - elapsedRef.current;

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min((elapsed / STORY_DURATION) * 100, 100);
      elapsedRef.current = elapsed;
      setProgress(pct);
      if (pct >= 100) {
        goNext();
      }
    }, 50);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [loaded, paused, currentIndex, goNext]);

  // Long-press to pause
  const handleTouchStart = () => {
    longPressRef.current = setTimeout(() => setPaused(true), 150);
  };
  const handleTouchEnd = () => {
    if (longPressRef.current) clearTimeout(longPressRef.current);
    setPaused(false);
  };

  // Swipe-down to close
  const y = useMotionValue(0);
  const opacity = useTransform(y, [0, 200], [1, 0]);
  const scale = useTransform(y, [0, 200], [1, 0.88]);

  const handleDragEnd = (_: any, info: { offset: { y: number } }) => {
    if (info.offset.y > 80) {
      onClose();
    }
  };

  const formattedTime = (() => {
    const diff = Date.now() - new Date(currentStory.created_at).getTime();
    const h = Math.floor(diff / 3600000);
    if (h < 1) return "Just now";
    if (h < 24) return `${h}h ago`;
    return "Yesterday";
  })();

  return (
    <motion.div
      className="fixed inset-0 z-[200] touch-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Drag-down container */}
      <motion.div
        drag="y"
        dragConstraints={{ top: 0, bottom: 300 }}
        dragElastic={0.3}
        onDragEnd={handleDragEnd}
        style={{ y, opacity, scale }}
        className="relative w-full h-full bg-black flex flex-col"
      >
        {/* ── Fullscreen media ── */}
        <div className="absolute inset-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStory.id}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <Image
                src={currentStory.media_url}
                alt=""
                fill
                priority
                className="object-cover"
                sizes="100vw"
                onLoad={() => setLoaded(true)}
              />
            </motion.div>
          </AnimatePresence>

          {/* Cinematic gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/70 pointer-events-none" />
          {/* Emotional ambient bloom */}
          <motion.div
            animate={{ opacity: [0.15, 0.3, 0.15] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at 50% 80%, ${themeColor}30 0%, transparent 60%)`,
            }}
          />
          {/* Floating dust particles */}
          {Array.from({ length: 12 }, (_, i) => ({
            id: i,
            x: 10 + Math.random() * 80,
            y: 10 + Math.random() * 80,
            size: Math.random() * 1.5 + 0.5,
            dur: 8 + Math.random() * 8,
            delay: Math.random() * 4,
          })).map((p) => (
            <motion.div
              key={p.id}
              animate={{ opacity: [0, 0.35, 0], y: [0, -20, 0] }}
              transition={{ duration: p.dur, delay: p.delay, repeat: Infinity }}
              className="absolute rounded-full bg-white pointer-events-none"
              style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
            />
          ))}
        </div>

        {/* ── Progress bars ── */}
        <div className="relative z-30 pt-[env(safe-area-inset-top,12px)] pt-3 px-3 flex gap-1">
          {stories.map((_, i) => (
            <div
              key={i}
              className="flex-1 h-[2.5px] rounded-full overflow-hidden"
              style={{ background: "rgba(255,255,255,0.25)" }}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: i < currentIndex ? "white" : i === currentIndex ? themeColor : "transparent" }}
                animate={{
                  width:
                    i < currentIndex
                      ? "100%"
                      : i === currentIndex
                      ? `${progress}%`
                      : "0%",
                }}
                transition={i === currentIndex ? { duration: 0.05, ease: "linear" } : {}}
              />
            </div>
          ))}
        </div>

        {/* ── Header: User info + close ── */}
        <div className="relative z-30 flex items-center justify-between px-4 pt-3 pb-2">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full overflow-hidden border-2"
              style={{ borderColor: themeColor }}
            >
              {userPhoto ? (
                <Image src={userPhoto} alt={userName} width={36} height={36} className="object-cover w-full h-full" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm font-light"
                  style={{ background: `${themeColor}30`, color: themeColor }}>
                  {userName[0]}
                </div>
              )}
            </div>
            <div>
              <p className="text-white text-sm font-light leading-none">{userName}</p>
              <p className="text-white/40 text-[9px] tracking-widest uppercase mt-0.5">{formattedTime}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* ── Tap zones for prev/next + hold to pause ── */}
        <div
          className="absolute inset-0 z-20 flex"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleTouchStart}
          onMouseUp={handleTouchEnd}
          onMouseLeave={handleTouchEnd}
        >
          {/* Prev zone */}
          <div className="flex-[2] h-full" onClick={goPrev} />
          {/* Next zone */}
          <div className="flex-[3] h-full" onClick={goNext} />
        </div>

        {/* ── Caption ── */}
        {currentStory.caption && (
          <div className="absolute bottom-[env(safe-area-inset-bottom,24px)] bottom-6 left-0 right-0 z-30 px-6 pb-2">
            <motion.p
              key={currentStory.id + "-caption"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-white/80 text-sm font-light tracking-wide text-center"
              style={{ textShadow: "0 1px 8px rgba(0,0,0,0.8)" }}
            >
              {currentStory.caption}
            </motion.p>
          </div>
        )}

        {/* ── Pause indicator ── */}
        <AnimatePresence>
          {paused && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none"
            >
              <div className="w-16 h-16 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center">
                <Pause className="w-6 h-6 text-white" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
