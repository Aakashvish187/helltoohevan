"use client";

import React, { useState, useRef, useEffect } from "react";
import { Mic, Square, Play, Pause, Trash2, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface VoiceRecorderProps {
  onSend: (audioBlob: Blob, duration: string) => void;
  onCancel: () => void;
  themeColor: string;
}

export default function VoiceRecorder({ onSend, onCancel, themeColor }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [waveform, setWaveform] = useState<number[]>([]);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      const chunks: BlobPart[] = [];
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/ogg; codecs=opus" });
        setAudioBlob(blob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
        setWaveform(prev => [...prev, Math.random() * 20 + 5].slice(-30));
      }, 100);
    } catch (err) {
      console.error("Mic error:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const formatTime = (seconds: number) => {
    const s = Math.floor(seconds / 10);
    const m = Math.floor(s / 60);
    return `${m}:${(s % 60).toString().padStart(2, "0")}.${seconds % 10}`;
  };

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 20, opacity: 0 }}
      className="flex flex-col gap-4 p-6 glass rounded-3xl"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`h-2 w-2 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-white/20'}`} />
          <span className="text-xl font-mono text-white tabular-nums">{formatTime(duration)}</span>
        </div>
        
        <div className="flex gap-2 h-8 items-center">
          {waveform.map((h, i) => (
            <motion.div
              key={i}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              className="w-1 rounded-full opacity-40"
              style={{ height: `${h}px`, backgroundColor: themeColor }}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <button onClick={onCancel} className="h-12 w-12 rounded-full glass flex items-center justify-center text-white/40 hover:text-red-400 transition-colors">
          <Trash2 className="h-5 w-5" />
        </button>

        {!isRecording && !audioBlob ? (
          <button onClick={startRecording} className="h-16 w-16 rounded-full bg-white text-black flex items-center justify-center shadow-lg active:scale-90 transition-all">
            <Mic className="h-6 w-6" />
          </button>
        ) : isRecording ? (
          <button onClick={stopRecording} className="h-16 w-16 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg active:scale-90 transition-all animate-pulse">
            <Square className="h-6 w-6" />
          </button>
        ) : (
          <button onClick={() => audioBlob && onSend(audioBlob, formatTime(duration))} className="flex-1 h-16 rounded-full bg-white text-black font-medium uppercase tracking-widest text-xs flex items-center justify-center gap-2 active:scale-95 transition-all">
            Send Voice Link <Send className="h-4 w-4" />
          </button>
        )}
        
        <div className="w-12" />
      </div>
    </motion.div>
  );
}
