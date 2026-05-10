"use client";

import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Plus, Upload, Camera, X, Loader2 } from "lucide-react";
import { Story } from "@/hooks/useStories";

interface StoryBubble {
  userId: string;
  stories: Story[];
  label: string;
  coverPhoto?: string;
  themeColor: string;
  isOwn?: boolean;
}

interface StoryBubblesProps {
  bubbles: StoryBubble[];
  onOpen: (stories: Story[], userId: string) => void;
  onUpload: (file: File, caption?: string) => Promise<boolean>;
  uploading: boolean;
  currentUser: string;
  themeColor: string;
}

const GLOW_RING_COLORS: Record<string, string> = {
  heli: "from-fuchsia-500 via-pink-400 to-purple-600",
  aakash: "from-cyan-400 via-sky-500 to-blue-600",
};

export default function StoryBubbles({
  bubbles,
  onOpen,
  onUpload,
  uploading,
  currentUser,
  themeColor,
}: StoryBubblesProps) {
  const [showUpload, setShowUpload] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && (file.type.startsWith("image/") || file.type.startsWith("video/"))) {
      handleFileSelect(file);
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile) return;
    const ok = await onUpload(selectedFile, caption || undefined);
    if (ok || true) {
      // Reset regardless
      setShowUpload(false);
      setPreviewUrl(null);
      setCaption("");
      setSelectedFile(null);
    }
  };

  const ringClass = (userId: string) =>
    GLOW_RING_COLORS[userId] ?? "from-violet-500 via-purple-400 to-pink-500";

  return (
    <>
      <div className="flex items-center gap-4 px-4 py-3 overflow-x-auto no-scrollbar">
        {/* ── Add Story bubble ── */}
        <motion.div
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowUpload(true)}
          className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <div className="relative w-[58px] h-[58px]">
            {/* Your own story ring (if exists) */}
            <div
              className="w-full h-full rounded-full border-2 border-dashed border-white/20 bg-white/[0.04] flex items-center justify-center backdrop-blur-sm"
            >
              <Plus className="w-5 h-5 text-white/40" />
            </div>
            {uploading && (
              <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                <Loader2 className="w-4 h-4 text-white animate-spin" />
              </div>
            )}
          </div>
          <span className="text-[8px] text-white/30 tracking-[0.3em] uppercase">Add</span>
        </motion.div>

        {/* ── Story bubbles per user ── */}
        {bubbles.map((bubble) => {
          const cover = bubble.coverPhoto ?? bubble.stories[bubble.stories.length - 1]?.media_url;
          const ringGrad = ringClass(bubble.userId);
          const glowColor = bubble.userId === "heli"
            ? "rgba(192,100,255,0.5)"
            : "rgba(0,180,255,0.5)";

          return (
            <motion.div
              key={bubble.userId}
              whileTap={{ scale: 0.9 }}
              onClick={() => onOpen(bubble.stories, bubble.userId)}
              className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <div className="relative w-[58px] h-[58px]">
                {/* Animated glow ring */}
                <motion.div
                  animate={{ opacity: [0.7, 1, 0.7], scale: [1, 1.04, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className={`absolute inset-0 rounded-full bg-gradient-to-tr ${ringGrad} p-[2.5px]`}
                  style={{ boxShadow: `0 0 18px ${glowColor}, 0 0 8px ${glowColor}` }}
                >
                  <div className="w-full h-full rounded-full bg-[#020207] overflow-hidden border border-black/30">
                    {cover ? (
                      <Image
                        src={cover}
                        alt={bubble.label}
                        width={54}
                        height={54}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center text-base font-extralight"
                        style={{ color: bubble.themeColor }}
                      >
                        {bubble.label[0]}
                      </div>
                    )}
                  </div>
                </motion.div>

                {/* Story count badge */}
                {bubble.stories.length > 1 && (
                  <div
                    className="absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 rounded-full text-[8px] flex items-center justify-center font-medium text-black"
                    style={{ backgroundColor: bubble.themeColor, width: 16, height: 16 }}
                  >
                    {bubble.stories.length}
                  </div>
                )}
              </div>
              <span className="text-[8px] text-white/50 tracking-[0.3em] uppercase truncate max-w-[54px] text-center">
                {bubble.label}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* ── Upload Sheet ── */}
      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex flex-col items-center justify-end"
            onClick={(e) => e.target === e.currentTarget && setShowUpload(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="w-full max-w-md bg-[#0a0a0f] rounded-t-3xl border-t border-white/5 p-6 pb-[env(safe-area-inset-bottom,24px)]"
            >
              {/* Handle */}
              <div className="w-10 h-1 rounded-full bg-white/15 mx-auto mb-6" />
              <h3 className="text-white font-light tracking-widest uppercase text-xs text-center mb-6">
                Add to Your Story
              </h3>

              {/* Drop zone / preview */}
              {previewUrl ? (
                <div className="relative w-full aspect-[9/14] rounded-2xl overflow-hidden mb-5">
                  {selectedFile?.type.startsWith("video/") ? (
                    <video src={previewUrl} className="w-full h-full object-cover" autoPlay muted loop playsInline />
                  ) : (
                    <Image src={previewUrl} alt="preview" fill className="object-cover" />
                  )}
                  <button
                    onClick={() => { setPreviewUrl(null); setSelectedFile(null); }}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              ) : (
                <div
                  ref={dropRef}
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full aspect-[3/2] rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-white/20 transition-colors mb-5"
                >
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center"
                    style={{ background: `${themeColor}18`, border: `1px solid ${themeColor}30` }}
                  >
                    <Upload className="w-6 h-6" style={{ color: themeColor }} />
                  </div>
                  <div className="text-center">
                    <p className="text-white/50 text-xs font-light tracking-widest uppercase">
                      Tap to choose
                    </p>
                    <p className="text-white/20 text-[9px] mt-1 tracking-widest">Photo or video</p>
                  </div>
                </div>
              )}

              {/* Caption input */}
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Add a caption..."
                maxLength={80}
                className="w-full h-11 bg-white/5 border border-white/8 rounded-full px-5 text-sm text-white font-light placeholder-white/20 focus:outline-none focus:border-white/20 transition-all mb-5"
              />

              {/* Action buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => { setShowUpload(false); setPreviewUrl(null); setSelectedFile(null); setCaption(""); }}
                  className="flex-1 h-12 rounded-2xl border border-white/10 text-white/40 text-sm font-light tracking-widest uppercase"
                >
                  Cancel
                </button>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={handleSubmit}
                  disabled={!selectedFile || uploading}
                  className="flex-1 h-12 rounded-2xl text-sm font-medium tracking-widest uppercase flex items-center justify-center gap-2 disabled:opacity-40"
                  style={{ background: themeColor, color: "#000" }}
                >
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Share"}
                </motion.button>
              </div>

              {/* Camera shortcut */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full mt-4 flex items-center justify-center gap-2 text-white/20 text-[10px] tracking-widest uppercase"
              >
                <Camera className="w-3 h-3" />
                <span>Camera roll</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
