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
import { ROOM_ID, USERS } from "@/lib/constants";
import Image from "next/image";

type MessageType = {
  id: string | number;
  text?: string;
  message?: string;
  sender_id: string;
  room_id?: string;
  created_at: string;
  type: "text" | "voice" | "snap" | "reel";
  media_url?: string;
  duration?: string;
  snap_state?: "new" | "opened";
};

const VAULT_MEMORIES = [
  { src: "/photos/heli1.jpeg", aspect: "tall", label: "Pure Moment" },
  { src: "/photos/heli2.jpeg", aspect: "square", label: "Golden Hour" },
  { src: "/photos/heli3.jpeg", aspect: "tall", label: "Infinite Soul" },
  { src: "/photos/heli2.jpeg", aspect: "square", label: "Night Whispers" },
  { src: "/photos/heli3.jpeg", aspect: "square", label: "Sunrise Hope" },
  { src: "/photos/heli1.jpeg", aspect: "tall", label: "Our Story" },
];

export default function MainApp() {
  const { currentUser, currentUserId, lockApp } = useAppContext();
  const supabase = createClient();
  const { stories, grouped, uploading, uploadStory } = useStories();

  const [activeTab, setActiveTab] = useState<"chat" | "stories" | "vault">("chat");
  const [inputText, setInputText] = useState("");
  const [showCamera, setShowCamera] = useState(false);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [activeSnap, setActiveSnap] = useState<MessageType | null>(null);
  const [snapTimer, setSnapTimer] = useState(5);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [viewerPhoto, setViewerPhoto] = useState<string | null>(null);

  const [storyViewer, setStoryViewer] = useState<{
    stories: Story[];
    userId: string;
  } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const senderId = currentUserId;

  const theme = {
    primary: currentUser === "Aakash" ? "#38bdf8" : "#f472b6",
    partnerName: currentUser === "Aakash" ? "Heli" : "Aakash",
    partnerPhoto: currentUser === "Aakash" ? "/photos/heli1.jpeg" : (localStorage.getItem("aakashImage") || "/photos/aakash1.png"),
  };

  // Realtime subscription: Remove server-side filter for maximum reliability
  useRealtime(
    "messages",
    undefined, 
    (newMsg: any) => {
      // Manual client-side filtering by ROOM_ID
      if (newMsg.room_id !== ROOM_ID) {
        console.log("⏭️ Realtime: Message from different room ignored", newMsg.room_id);
        return;
      }
      
      console.log("📨 Realtime: New shared message received:", newMsg);
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMsg.id)) return prev;
        return [...prev, newMsg];
      });
    },
    (updatedMsg: any) => {
      if (updatedMsg.room_id !== ROOM_ID) return;
      console.log("🔄 Realtime: Shared message updated:", updatedMsg);
      setMessages((prev) => prev.map(m => m.id === updatedMsg.id ? updatedMsg : m));
    }
  );

  useEffect(() => {
    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("room_id", ROOM_ID)
        .order("created_at", { ascending: true });
      if (!error && data) setMessages(data);
    };
    fetchMessages();
  }, [supabase]);

  useEffect(() => {
    if (activeTab === "chat") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeTab]);

  const handleSendMessage = async (text?: string, type: MessageType["type"] = "text", mediaUrl?: string, duration?: string) => {
    const content = text || inputText;
    if (!content && !mediaUrl) {
      console.log("⚠️ Cannot send empty message");
      return;
    }

    if (!senderId) {
      console.error("❌ Cannot send message: senderId is null. Current User:", currentUser);
      return;
    }

    const newMsg = {
      room_id: ROOM_ID,
      sender_id: senderId,
      message: content,
    };

    try {
      // Primary attempt: using sender_id (most likely)
      const { data, error } = await supabase.from("messages").insert([newMsg]).select();
      
      if (error) {
        console.warn("🔄 Primary insert failed, trying user_id fallback...", error.message);
        
        // Fallback: use user_id instead of sender_id
        const { sender_id, ...rest } = newMsg;
        const fallbackMsg = { ...rest, user_id: senderId };
        const { data: d2, error: e2 } = await supabase.from("messages").insert([fallbackMsg]).select();
        
        if (e2) {
          console.error("❌ All insert attempts failed:", JSON.stringify(e2, null, 2));
          return;
        }
        console.log("✅ Message sent (user_id fallback):", d2);
      } else {
        console.log("✅ Message sent successfully:", data);
      }
      
      setInputText("");
      if (type === "snap") setShowCamera(false);
    } catch (err) {
      console.error("💥 Unexpected error during send:", err);
    }
  };

  const handleStoryUpload = async (file: File, caption?: string): Promise<boolean> => {
    if (!senderId) {
      console.error("❌ Story Upload Failed: Missing senderId");
      return false;
    }

    try {
      console.log("🚀 Starting story upload...", { fileName: file.name, senderId });
      const success = await uploadStory(file, senderId, caption);
      
      if (success) {
        console.log("✅ Story uploaded successfully");
        return true;
      } else {
        console.error("❌ Story upload returned false (likely DB/Storage issue)");
        return false;
      }
    } catch (err) {
      console.error("💥 Unexpected error during story upload:", err);
      return false;
    }
  };

  const openSnap = (msg: MessageType) => {
    if (msg.snap_state === "opened") return;
    setActiveSnap(msg);
    setSnapTimer(5);
    const interval = setInterval(() => {
      setSnapTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          closeSnap(msg.id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const closeSnap = async (msgId: string | number) => {
    setActiveSnap(null);
    await supabase.from("messages").update({ snap_state: "opened" }).eq("id", msgId);
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, snap_state: "opened" } : m));
  };

  const storyBubbles = Object.entries(grouped).map(([userId, userStories]) => ({
    userId,
    stories: userStories,
    label: userId === USERS.HELI ? "Heli" : "Aakash",
    coverPhoto: userId === USERS.HELI ? "/photos/heli1.jpeg" : (localStorage.getItem("aakashImage") || "/photos/aakash1.png"),
    themeColor: userId === USERS.HELI ? "#f472b6" : "#38bdf8",
    isOwn: userId === senderId,
  }));

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-black text-white overflow-hidden safe-pb font-sans">
      
      {/* ── Background Gradients ── */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[40vh] bg-gradient-to-b from-[#2a0d1d] to-transparent opacity-30" />
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full blur-[150px] opacity-10" style={{ background: theme.primary }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] opacity-[0.02]"
          style={{ background: `radial-gradient(circle, ${theme.primary} 0%, transparent 60%)` }} />
      </div>

      {/* ── HEADER ── */}
      <header className="relative z-30 px-6 py-4 flex items-center justify-between border-b border-white/5 bg-black/60 backdrop-blur-3xl safe-pt">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="h-11 w-11 rounded-full border-2 border-white/10 p-0.5 shadow-lg">
              <Image
                src={theme.partnerPhoto}
                alt={theme.partnerName}
                width={44}
                height={44}
                className="object-cover w-full h-full rounded-full"
              />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-black bg-emerald-500" />
          </div>
          <div>
            <h2 className="text-base font-light tracking-wide text-white/95">{theme.partnerName}</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: theme.primary }} />
              <span className="text-[10px] text-white/30 uppercase tracking-[0.1em] font-light">Connected</span>
            </div>
          </div>
        </div>
        <button
          onClick={lockApp}
          className="h-10 w-10 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white/20 active:scale-95 transition-all"
        >
          <Lock className="h-4 w-4" />
        </button>
      </header>

      {/* ── MAIN CONTENT AREA ── */}
      <main className="flex-1 overflow-hidden relative z-10 flex flex-col min-h-0">
        <AnimatePresence mode="wait">
          
          {/* CHAT TAB */}
          {activeTab === "chat" && (
            <motion.div
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col min-h-0"
            >
              {/* Stories Bar */}
              <div className="py-4 border-b border-white/5 bg-white/[0.01]">
                <StoryBubbles
                  bubbles={storyBubbles}
                  onOpen={(s, userId) => setStoryViewer({ stories: s, userId })}
                  onUpload={handleStoryUpload}
                  uploading={uploading}
                  currentUser={senderId || ""}
                  themeColor={theme.primary}
                />
              </div>

              {/* Chat View */}
              <div className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-5 smooth-scroll">
                {messages.length === 0 && (
                  <div className="flex-1 flex flex-col items-center justify-center py-20 opacity-10">
                    <Heart className="h-14 w-14 mb-4 animate-pulse text-rose-400" fill="currentColor" />
                    <p className="text-[11px] tracking-[0.2em] uppercase">Start our conversation</p>
                  </div>
                )}
                {messages.map((msg, idx) => {
                  const msgSenderId = msg.sender_id || msg.user_id;
                  const isMe = msgSenderId === senderId;
                  const textContent = msg.message || msg.text;
                  
                  // Debug log for each message
                  console.log("📝 Rendering Msg:", { id: msg.id, sender: msgSenderId, isMe, text: textContent });

                  return (
                    <motion.div
                      key={msg.id || idx}
                      initial={{ opacity: 0, y: 15, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className={`flex flex-col max-w-[85%] ${isMe ? "self-end items-end" : "self-start items-start"}`}
                    >
                      {/* Text Message Rendering (Works even if msg.type is missing) */}
                      {textContent && (
                        <div
                          className="px-4 py-3 rounded-[22px] text-[15px] leading-relaxed shadow-2xl border border-white/10 relative z-10"
                          style={
                            isMe
                              ? {
                                  background: `linear-gradient(135deg, ${theme.primary} 0%, #000 100%)`,
                                  color: "white",
                                  borderRadius: "22px 22px 4px 22px",
                                  boxShadow: `0 4px 20px -5px ${theme.primary}40`,
                                }
                              : { 
                                  background: "rgba(255,255,255,0.12)", 
                                  color: "white",
                                  borderRadius: "22px 22px 22px 4px",
                                  backdropFilter: "blur(12px)"
                                }
                          }
                        >
                          {textContent}
                        </div>
                      )}

                      {/* Snap Rendering (Fallback if type is somehow present) */}
                      {msg.type === "snap" && msg.media_url && (
                        <div
                          onClick={() => openSnap(msg)}
                          className="w-44 aspect-[4/5] rounded-[28px] overflow-hidden border border-white/10 bg-white/5 cursor-pointer relative group glass-romantic"
                        >
                          {msg.snap_state === "new" ? (
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                              <div className="h-12 w-12 rounded-full bg-white/10 flex items-center justify-center border border-white/20 animate-pulse">
                                <ImageIcon className="h-6 w-6 text-white" />
                              </div>
                              <span className="text-[10px] uppercase tracking-widest text-white/60 font-light">New Memory</span>
                            </div>
                          ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-10">
                              <ImageIcon className="h-5 w-5" />
                              <span className="text-[8px] uppercase tracking-widest">Seen</span>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <span className="text-[9px] text-white/30 mt-2 px-1 font-light tracking-[0.1em]">
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </motion.div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input Bar */}
              <div className="px-5 py-4 bg-black/60 backdrop-blur-2xl border-t border-white/5">
                <div className="flex items-center gap-3 bg-white/[0.03] rounded-full px-5 py-2.5 border border-white/5 shadow-inner">
                  <button 
                    onClick={() => setShowCamera(true)}
                    className="h-9 w-9 flex items-center justify-center rounded-full bg-white/5 text-white/40 active:scale-90 transition-all"
                  >
                    <Camera className="h-5 w-5" />
                  </button>
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Message..."
                    className="flex-1 bg-transparent border-none outline-none text-[15px] font-light placeholder:text-white/20 h-10"
                  />
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={!inputText.trim()}
                    className={`h-9 w-9 flex items-center justify-center rounded-full transition-all active:scale-90 ${inputText.trim() ? "bg-white text-black" : "bg-white/5 text-white/10"}`}
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STORIES TAB */}
          {activeTab === "stories" && (
            <motion.div
              key="stories"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 p-6 overflow-y-auto"
            >
              <h2 className="text-xl font-light tracking-widest uppercase mb-10 text-white/50">Recent Stories</h2>
              <div className="grid grid-cols-2 gap-5">
                {Object.entries(grouped).map(([userId, userStories], i) => (
                  <motion.div
                    key={userId}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => setStoryViewer({ stories: userStories, userId })}
                    className="aspect-[4/6] rounded-[32px] overflow-hidden relative group cursor-pointer shadow-2xl border border-white/5"
                  >
                    <Image
                      src={userStories[userStories.length - 1].media_url}
                      alt=""
                      fill
                      className="object-cover transition-transform duration-[3s] group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-90" />
                    <div className="absolute bottom-5 left-5 flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-full border-2 border-white/20 p-0.5">
                        <Image
                          src={userId === USERS.HELI ? "/photos/heli1.jpeg" : "/photos/aakash1.png"}
                          alt=""
                          width={36}
                          height={36}
                          className="rounded-full object-cover w-full h-full"
                        />
                      </div>
                      <span className="text-xs text-white/90 font-light tracking-wide">
                        {userId === USERS.HELI ? "Heli" : "Aakash"}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* VAULT TAB */}
          {activeTab === "vault" && (
            <motion.div
              key="vault"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col"
            >
              {!vaultUnlocked ? (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center" onClick={() => setVaultUnlocked(true)}>
                  <div className="h-28 w-28 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center mb-10 shadow-[0_0_50px_rgba(255,255,255,0.02)]">
                    <Lock className="h-10 w-10 text-white/10" />
                  </div>
                  <h3 className="text-xl font-light tracking-[0.3em] uppercase text-white/70 mb-3">Our Sanctuary</h3>
                  <p className="text-[10px] text-white/20 uppercase tracking-[0.2em] font-light">Tap to relive our journey</p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto p-6 pb-32">
                  <h2 className="text-xl font-light tracking-widest uppercase mb-12 text-white/50">Memories</h2>
                  <div className="grid grid-cols-2 gap-5">
                    {VAULT_MEMORIES.map((photo, i) => (
                      <motion.div
                        key={photo.label + i}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        onClick={() => setViewerPhoto(photo.src)}
                        className={`rounded-[28px] overflow-hidden relative cursor-pointer group shadow-xl border border-white/5 ${photo.aspect === "tall" ? "aspect-[3/4.5]" : "aspect-square"}`}
                      >
                        <Image src={photo.src} alt="" fill className="object-cover transition-transform duration-[2s] group-hover:scale-110" />
                        <div className="absolute inset-0 bg-black/30 group-hover:bg-transparent transition-colors duration-700" />
                        <div className="absolute bottom-5 left-5">
                          <span className="text-[10px] text-white/70 uppercase tracking-[0.2em] font-light">{photo.label}</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* ── BOTTOM NAVIGATION ── */}
      <nav className="relative z-40 h-[92px] flex items-center justify-around px-8 bg-black/90 backdrop-blur-3xl border-t border-white/5 safe-pb shadow-[0_-20px_50px_rgba(0,0,0,0.5)]">
        {[
          { id: "chat", icon: <Send className="h-5 w-5" />, label: "Chat" },
          { id: "stories", icon: <Plus className="h-6 w-6" />, label: "Stories" },
          { id: "vault", icon: <Heart className="h-5 w-5" />, label: "Vault" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex flex-col items-center gap-1.5 transition-all duration-300 relative ${activeTab === tab.id ? "text-rose-400" : "text-white/20 hover:text-white/40"}`}
          >
            <div className={`transition-all duration-500 ${activeTab === tab.id ? "scale-110 -translate-y-1" : "scale-100"}`}>
              {tab.icon}
            </div>
            <span className="text-[9px] uppercase tracking-[0.2em] font-medium">{tab.label}</span>
            {activeTab === tab.id && (
              <motion.div layoutId="nav-glow" className="absolute -inset-x-4 -inset-y-2 bg-rose-500/5 blur-lg rounded-full" />
            )}
          </button>
        ))}
      </nav>

      {/* ── OVERLAYS & MODALS ── */}
      {showCamera && (
        <CameraOverlay
          onClose={() => setShowCamera(false)}
          onCapture={(blob) => {
            const url = URL.createObjectURL(blob);
            handleSendMessage(null, "snap", url);
          }}
          themeColor={theme.primary}
        />
      )}

      {storyViewer && (
        <StoryViewer
          stories={storyViewer.stories}
          userName={storyViewer.userId === USERS.HELI ? "Heli" : "Aakash"}
          onClose={() => setStoryViewer(null)}
        />
      )}

      <AnimatePresence>
        {activeSnap && (
          <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="fixed inset-0 z-[100] bg-black"
          >
            <div className="absolute top-12 left-0 right-0 px-6 flex justify-between items-center z-10">
              <div className="h-1 bg-white/20 flex-1 rounded-full overflow-hidden mr-5">
                <motion.div
                  initial={{ width: "100%" }}
                  animate={{ width: "0%" }}
                  transition={{ duration: 5, ease: "linear" }}
                  className="h-full bg-white"
                />
              </div>
              <span className="text-white font-mono text-xl tabular-nums">{snapTimer}</span>
            </div>
            <Image src={activeSnap.media_url!} alt="Snap" fill className="object-contain" />
          </motion.div>
        )}
      </AnimatePresence>

      {viewerPhoto && (
        <div 
          className="fixed inset-0 z-[110] bg-black/98 flex items-center justify-center p-6 backdrop-blur-2xl"
          onClick={() => setViewerPhoto(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative w-full max-w-lg aspect-[4/5] rounded-[40px] overflow-hidden shadow-[0_0_100px_rgba(244,114,182,0.1)]"
          >
            <Image src={viewerPhoto} alt="Preview" fill className="object-cover" />
            <button className="absolute top-6 right-6 h-10 w-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10">
              <X className="h-5 w-5 text-white/50" />
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
