"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, Mic, Send, Image as ImageIcon, Heart,
  Play, Lock, Camera, Plus, MoreHorizontal, X,
} from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import CameraOverlay from "./CameraOverlay";
import VoiceRecorder from "./VoiceRecorder";
import StoryBubbles from "./StoryBubbles";
import StoryViewer from "./StoryViewer";
import { createClient } from "@/utils/supabase/client";
import { useRealtime } from "@/hooks/useRealtime";
import { useStories, Story } from "@/hooks/useStories";
import Image from "next/image";

type MessageType = {
  id: string | number;
  text?: string;
  sender_id: string;
  created_at: string;
  type: "text" | "voice" | "snap" | "reel";
  media_url?: string;
  duration?: string;
  snap_state?: "new" | "opened";
};

// Local gallery photos
const GALLERY_PHOTOS = [
  { src: "/photos/heli1.jpeg", aspect: "tall", label: "Together" },
  { src: "/photos/heli2.jpeg", aspect: "square", label: "Golden Hour" },
  { src: "/photos/heli3.jpeg", aspect: "tall", label: "Moment" },
  { src: "/photos/heli2.jpeg", aspect: "square", label: "Late Night" },
  { src: "/photos/heli3.jpeg", aspect: "square", label: "Sunrise" },
  { src: "/photos/heli1.jpeg", aspect: "tall", label: "Always" },
];

export default function MainApp() {
  const { currentUser, lockApp } = useAppContext();
  const supabase = createClient();
  const { stories, grouped, uploading, uploadStory } = useStories();

  const [activeTab, setActiveTab] = useState<"chat" | "gallery">("chat");
  const [inputText, setInputText] = useState("");
  const [showCamera, setShowCamera] = useState(false);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [activeSnap, setActiveSnap] = useState<MessageType | null>(null);
  const [snapTimer, setSnapTimer] = useState(5);
  const [galleryUnlocked, setGalleryUnlocked] = useState(false);
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [viewerPhoto, setViewerPhoto] = useState<string | null>(null);

  // Story viewer state
  const [storyViewer, setStoryViewer] = useState<{
    stories: Story[];
    userId: string;
  } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isAakash = currentUser === "Aakash";
  const senderId = currentUser?.toLowerCase() ?? "aakash";

  const theme = {
    primary: isAakash ? "#00d4ff" : "#c084fc",
    glow: isAakash ? "rgba(0,212,255,0.25)" : "rgba(192,132,252,0.25)",
    wallpaper: "/photos/heli3.jpeg",
    partnerName: isAakash ? "Heli" : "Aakash",
    partnerPhoto: isAakash ? "/photos/heli1.jpeg" : "/photos/aakash1.png",
    partnerInitial: isAakash ? "H" : "A",
    ringGrad: isAakash
      ? "from-fuchsia-500 via-pink-400 to-purple-600"
      : "from-cyan-400 via-sky-500 to-blue-600",
  };

  // Build story bubbles for the bar
  const storyBubbles = Object.entries(grouped).map(([userId, userStories]) => ({
    userId,
    stories: userStories,
    label: userId === "heli" ? "Heli" : "Aakash",
    coverPhoto: userId === "heli" ? "/photos/heli1.jpeg" : "/photos/aakash1.png",
    themeColor: userId === "heli" ? "#c084fc" : "#00d4ff",
    isOwn: userId === senderId,
  }));

  // Fetch initial messages
  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .order("created_at", { ascending: true });
      if (data) setMessages(data);
    };
    fetch();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Realtime messages
  useRealtime<MessageType>("messages", (msg) => {
    setMessages((prev) => [...prev, msg]);
  });

  // Snap timer
  useEffect(() => {
    let t: NodeJS.Timeout;
    if (activeSnap && snapTimer > 0) {
      t = setInterval(() => setSnapTimer((p) => p - 1), 1000);
    } else if (activeSnap && snapTimer === 0) {
      closeSnap();
    }
    return () => clearInterval(t);
  }, [activeSnap, snapTimer]);

  const handleSendText = async () => {
    if (!inputText.trim()) return;
    const { error } = await supabase
      .from("messages")
      .insert({ text: inputText, sender_id: senderId, type: "text" });
    if (!error) setInputText("");
  };

  const handleCaptureMedia = async (dataUrl: string) => {
    setShowCamera(false);
    await supabase
      .from("messages")
      .insert({ sender_id: senderId, type: "snap", media_url: dataUrl, snap_state: "new" });
  };

  const handleVoiceSend = async (blob: Blob, duration: string) => {
    setShowVoiceRecorder(false);
    await supabase
      .from("messages")
      .insert({ sender_id: senderId, type: "voice", duration, media_url: "simulated" });
  };

  const openSnap = (msg: MessageType) => {
    if (msg.snap_state === "opened") return;
    setActiveSnap(msg);
    setSnapTimer(5);
  };

  const closeSnap = async () => {
    if (activeSnap) {
      await supabase
        .from("messages")
        .update({ snap_state: "opened" })
        .eq("id", activeSnap.id);
      setActiveSnap(null);
    }
  };

  const handleStoryUpload = useCallback(
    async (file: File, caption?: string) => {
      return uploadStory(file, senderId, caption);
    },
    [uploadStory, senderId]
  );

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#020207] text-white">

      {/* ── WALLPAPER ── */}
      <div className="absolute inset-0 z-0">
        <Image src={theme.wallpaper} alt="" fill className="object-cover object-center" />
        <div className="absolute inset-0 bg-[#020207]/82" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#020207]/95 via-[#020207]/50 to-[#020207]/95" />
        <motion.div
          animate={{ opacity: [0.08, 0.18, 0.08], x: [-20, 20, -20] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
          style={{ background: `radial-gradient(circle, ${theme.glow} 0%, transparent 70%)` }}
        />
      </div>

      {/* ── HEADER ── */}
      <header className="relative z-30 flex items-center justify-between px-5 pt-14 pb-3 bg-gradient-to-b from-[#020207] via-[#020207]/80 to-transparent">
        <div className="flex items-center gap-3">
          <button
            onClick={lockApp}
            className="h-9 w-9 flex items-center justify-center rounded-full bg-white/5 border border-white/8 backdrop-blur-md"
          >
            <ChevronLeft className="h-5 w-5 text-white/70" />
          </button>
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-full overflow-hidden border border-white/15"
              style={{ boxShadow: `0 0 16px ${theme.glow}` }}
            >
              <Image
                src={theme.partnerPhoto}
                alt={theme.partnerName}
                width={40}
                height={40}
                className="object-cover w-full h-full"
              />
            </div>
            <div>
              <h2 className="text-sm font-light leading-none mb-1 tracking-wide">
                {theme.partnerName}
              </h2>
              <div className="flex items-center gap-1.5">
                <motion.div
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: theme.primary }}
                />
                <span className="text-[9px] text-white/30 uppercase tracking-widest">Connected</span>
              </div>
            </div>
          </div>
        </div>
        <button
          onClick={lockApp}
          className="h-9 w-9 flex items-center justify-center rounded-full bg-white/5 border border-white/8 text-white/30 hover:text-red-400 transition-colors"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </header>

      {/* ── STORIES BAR (chat tab only) ── */}
      {activeTab === "chat" && (
        <div className="relative z-20 border-b border-white/5">
          <StoryBubbles
            bubbles={storyBubbles}
            onOpen={(s, userId) => setStoryViewer({ stories: s, userId })}
            onUpload={handleStoryUpload}
            uploading={uploading}
            currentUser={senderId}
            themeColor={theme.primary}
          />
        </div>
      )}

      {/* ── TAB CONTENT ── */}
      <div className="flex-1 overflow-hidden relative z-10 flex flex-col min-h-0">
        <AnimatePresence mode="wait">

          {/* CHAT */}
          {activeTab === "chat" && (
            <motion.div
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-5 min-h-0 smooth-scroll"
            >
              {messages.length === 0 && (
                <div className="flex-1 flex flex-col items-center justify-center py-20 opacity-15">
                  <Heart className="h-14 w-14 mb-4" strokeWidth={1} />
                  <p className="text-[10px] tracking-[0.3em] uppercase">Secure Channel Active</p>
                </div>
              )}
              {messages.map((msg, idx) => {
                const isMe = msg.sender_id === senderId;
                return (
                  <motion.div
                    key={msg.id || idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col max-w-[75%] ${isMe ? "self-end items-end" : "self-start items-start"}`}
                  >
                    {msg.type === "text" && (
                      <div
                        className="px-5 py-3 rounded-2xl backdrop-blur-md border text-sm font-light leading-relaxed"
                        style={
                          isMe
                            ? {
                                background: "rgba(255,255,255,0.06)",
                                border: `1px solid ${theme.primary}30`,
                                borderRight: `2px solid ${theme.primary}`,
                              }
                            : { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }
                        }
                      >
                        {msg.text}
                      </div>
                    )}
                    {msg.type === "snap" && (
                      <div
                        onClick={() => openSnap(msg)}
                        className="w-36 aspect-[3/4] rounded-2xl overflow-hidden backdrop-blur-md border border-white/10 bg-white/5 cursor-pointer relative"
                      >
                        {msg.snap_state === "new" ? (
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/20 backdrop-blur-sm">
                            <motion.div
                              animate={{ scale: [1, 1.1, 1] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            >
                              <div className="h-10 w-10 rounded-full border border-white/30 flex items-center justify-center">
                                <div className="h-4 w-4 bg-white rounded-sm" />
                              </div>
                            </motion.div>
                            <span className="text-[9px] uppercase tracking-widest text-white/70">New Snap</span>
                          </div>
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-[9px] uppercase tracking-widest text-white/20">Opened</span>
                          </div>
                        )}
                      </div>
                    )}
                    {msg.type === "voice" && (
                      <div className="flex items-center gap-3 px-4 py-3 rounded-full backdrop-blur-md bg-white/5 border border-white/8">
                        <Play className="h-3.5 w-3.5 text-white/70" />
                        <div className="flex items-end gap-0.5 h-5">
                          {[2, 4, 8, 5, 3, 7, 9, 6, 4, 5, 3, 6, 8, 5, 3].map((h, i) => (
                            <div key={i} className="w-0.5 rounded-full bg-white/25" style={{ height: `${h * 2}px` }} />
                          ))}
                        </div>
                        <span className="text-[9px] text-white/40 font-mono">{msg.duration}</span>
                      </div>
                    )}
                    <span className="text-[8px] text-white/15 mt-1.5 tracking-widest uppercase">
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </motion.div>
                );
              })}
              <div ref={messagesEndRef} />
            </motion.div>
          )}

          {/* GALLERY */}
          {activeTab === "gallery" && (
            <motion.div
              key="gallery"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 overflow-y-auto"
            >
              <AnimatePresence mode="wait">
                {!galleryUnlocked ? (
                  <motion.div
                    key="locked"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="h-full flex flex-col items-center justify-center gap-6 px-6 py-20"
                    onClick={() => setGalleryUnlocked(true)}
                  >
                    <div className="relative w-full max-w-xs aspect-square rounded-3xl overflow-hidden">
                      <Image src="/photos/heli1.jpeg" alt="" fill className="object-cover filter blur-xl scale-110 opacity-40" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                        <motion.div
                          animate={{ boxShadow: ["0 0 0px rgba(192,132,252,0)", "0 0 40px rgba(192,132,252,0.5)", "0 0 0px rgba(192,132,252,0)"] }}
                          transition={{ duration: 3, repeat: Infinity }}
                          className="h-20 w-20 rounded-full border border-white/15 bg-white/5 backdrop-blur-md flex items-center justify-center cursor-pointer"
                        >
                          <Lock className="h-8 w-8 text-white/50" />
                        </motion.div>
                        <p className="text-[10px] text-white/30 uppercase tracking-[0.4em]">Tap to unlock vault</p>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="unlocked" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 pt-6 pb-24">
                    <div className="flex items-center justify-between mb-6 px-2">
                      <div>
                        <h3 className="text-lg font-extralight text-white tracking-widest">Shared Memories</h3>
                        <p className="text-[9px] text-white/30 uppercase tracking-widest mt-0.5">
                          Private Vault · {GALLERY_PHOTOS.length} moments
                        </p>
                      </div>
                    </div>
                    <div className="columns-2 gap-3 space-y-3">
                      {GALLERY_PHOTOS.map((photo, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.08 }}
                          onClick={() => setViewerPhoto(photo.src)}
                          className={`relative w-full rounded-2xl overflow-hidden cursor-pointer group break-inside-avoid ${photo.aspect === "tall" ? "aspect-[3/4]" : "aspect-square"}`}
                        >
                          <Image src={photo.src} alt={photo.label} fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                          <div className="absolute bottom-3 left-3">
                            <span className="text-[9px] text-white/60 uppercase tracking-widest">{photo.label}</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* ── INPUT FOOTER ── */}
      <footer className="relative z-30 px-5 pt-3 pb-10 bg-gradient-to-t from-[#020207] via-[#020207]/90 to-transparent">
        {activeTab === "chat" && (
          <div className="flex items-center gap-3 mb-5">
            <button
              onClick={() => setShowCamera(true)}
              className="h-11 w-11 rounded-full bg-white/5 border border-white/8 flex items-center justify-center hover:bg-white/10 transition-all shrink-0"
            >
              <Camera className="h-4 w-4 text-white/60" />
            </button>
            <div className="flex-1 relative flex items-center">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendText()}
                placeholder="Synchronize thoughts..."
                className="w-full h-11 bg-white/5 border border-white/8 rounded-full px-5 pr-14 text-sm font-light placeholder-white/20 focus:outline-none focus:border-white/20 transition-all backdrop-blur-md"
              />
              {inputText ? (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleSendText}
                  className="absolute right-1 h-9 w-9 rounded-full bg-white text-black flex items-center justify-center"
                >
                  <Send className="h-3.5 w-3.5 ml-0.5" />
                </motion.button>
              ) : (
                <button
                  onClick={() => setShowVoiceRecorder(true)}
                  className="absolute right-1 h-9 w-9 rounded-full bg-white/5 border border-white/8 flex items-center justify-center hover:bg-white/10 transition-all"
                >
                  <Mic className="h-3.5 w-3.5 text-white/50" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Bottom nav */}
        <div className="flex items-center justify-around">
          {[
            {
              id: "chat",
              icon: (
                <div className="h-4 w-4 rounded-full border-2 border-current flex items-center justify-center">
                  <div className="h-1 w-1 rounded-full bg-current" />
                </div>
              ),
              label: "Link",
            },
            { id: "gallery", icon: <ImageIcon className="h-4 w-4" />, label: "Vault" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as "chat" | "gallery")}
              className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${activeTab === tab.id ? "text-white" : "text-white/20"}`}
            >
              {tab.icon}
              <span className="text-[7px] uppercase tracking-widest">{tab.label}</span>
              {activeTab === tab.id && (
                <motion.div
                  layoutId="nav-dot"
                  className="h-0.5 w-4 rounded-full mt-0.5"
                  style={{ backgroundColor: theme.primary }}
                />
              )}
            </button>
          ))}
        </div>
      </footer>

      {/* ── OVERLAYS ── */}
      <AnimatePresence>

        {/* Camera */}
        {showCamera && (
          <CameraOverlay
            onClose={() => setShowCamera(false)}
            onCapture={handleCaptureMedia}
            themeColor={theme.primary}
          />
        )}

        {/* Voice Recorder */}
        {showVoiceRecorder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end px-5 pb-14 bg-black/60 backdrop-blur-sm"
          >
            <div className="w-full">
              <VoiceRecorder
                onSend={handleVoiceSend}
                onCancel={() => setShowVoiceRecorder(false)}
                themeColor={theme.primary}
              />
            </div>
          </motion.div>
        )}

        {/* Snap Viewer */}
        {activeSnap && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black flex flex-col"
            onClick={closeSnap}
          >
            <div className="absolute top-0 left-0 w-full h-0.5 bg-white/10">
              <motion.div
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: 5, ease: "linear" }}
                className="h-full"
                style={{ backgroundColor: theme.primary }}
              />
            </div>
            <div className="absolute top-8 right-6 z-10">
              <span className="text-2xl font-extralight tabular-nums" style={{ color: theme.primary }}>
                {snapTimer}
              </span>
            </div>
            {activeSnap.media_url && (
              <img src={activeSnap.media_url} alt="" className="flex-1 w-full object-contain" />
            )}
          </motion.div>
        )}

        {/* Cinematic Story Viewer */}
        {storyViewer && (
          <StoryViewer
            stories={storyViewer.stories}
            userName={storyViewer.userId === "heli" ? "Heli" : "Aakash"}
            userPhoto={storyViewer.userId === "heli" ? "/photos/heli1.jpeg" : "/photos/aakash1.png"}
            themeColor={storyViewer.userId === "heli" ? "#c084fc" : "#00d4ff"}
            onClose={() => setStoryViewer(null)}
          />
        )}

        {/* Gallery photo viewer */}
        {viewerPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black flex items-center justify-center"
            onClick={() => setViewerPhoto(null)}
          >
            <Image src={viewerPhoto} alt="" fill className="object-contain" />
            <div className="absolute inset-0 bg-black/30" />
            <button className="absolute top-14 right-5 h-10 w-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center">
              <X className="h-5 w-5 text-white" />
            </button>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
