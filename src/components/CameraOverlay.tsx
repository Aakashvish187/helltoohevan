"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Zap, RefreshCcw, Moon, Image as ImageIcon } from "lucide-react";

interface CameraOverlayProps {
  onClose: () => void;
  onCapture: (mediaData: string) => void;
  themeColor: string;
}

export default function CameraOverlay({ onClose, onCapture, themeColor }: CameraOverlayProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [flash, setFlash] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    async function setupCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false,
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
      }
    }

    setupCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Flash effect
        setFlash(true);
        setTimeout(() => setFlash(false), 150);

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        
        // Wait for flash animation to look better
        setTimeout(() => {
          onCapture(dataUrl);
        }, 300);
      }
    }
  };

  const handleDragEnd = (e: any, info: any) => {
    if (info.offset.y > 100) {
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ y: "100%", opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: "100%", opacity: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      onDragEnd={handleDragEnd}
      className="fixed inset-0 z-50 flex flex-col bg-black text-white overflow-hidden touch-none"
    >
      <AnimatePresence>
        {flash && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
            className="absolute inset-0 bg-white z-[60]"
          />
        )}
      </AnimatePresence>

      {/* Real Viewfinder */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Animated subtle grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_10%,transparent_100%)]"></div>
        
        <motion.div 
          animate={{ 
            boxShadow: [`inset 0 0 0px ${themeColor}00`, `inset 0 0 50px ${themeColor}40`, `inset 0 0 0px ${themeColor}00`] 
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute inset-0 pointer-events-none"
        />
      </div>

      {/* Top Controls */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-12 pb-4 bg-gradient-to-b from-black/40 to-transparent">
        <button onClick={onClose} className="p-2 rounded-full glass hover:bg-white/10 active:scale-90 transition-all">
          <X className="h-6 w-6 text-white" />
        </button>
        
        <div className="flex gap-4">
          <button className="p-2 rounded-full hover:bg-white/10 active:scale-90 transition-all">
            <Zap className="h-6 w-6 text-white/80" />
          </button>
          <button className="p-2 rounded-full hover:bg-white/10 active:scale-90 transition-all">
            <Moon className="h-6 w-6 text-white/80" />
          </button>
        </div>
      </div>

      <div className="flex-1"></div>

      {/* Bottom Controls */}
      <div className="relative z-10 px-6 pb-12 pt-8 flex items-center justify-between bg-gradient-to-t from-black/40 to-transparent">
        <button className="p-3 rounded-full hover:bg-white/10 active:scale-90 transition-all">
          <ImageIcon className="h-7 w-7 text-white/80" />
        </button>

        {/* Shutter Button */}
        <div className="relative flex items-center justify-center">
          <motion.div 
            className="absolute w-20 h-20 rounded-full border-[3px] border-white/30"
          ></motion.div>
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={handleCapture}
            className="w-[68px] h-[68px] rounded-full bg-white flex items-center justify-center relative z-20"
          >
            <div className="w-[62px] h-[62px] rounded-full border-2 border-black/10"></div>
          </motion.button>
        </div>

        <button className="p-3 rounded-full hover:bg-white/10 active:scale-90 transition-all">
          <RefreshCcw className="h-7 w-7 text-white/80" />
        </button>
      </div>
    </motion.div>
  );
}
