"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { USERS, UserID } from "@/lib/constants";

export type UserProfile = "Aakash" | "Heli" | null;
// cinematic = post-PIN splash, plays before profileSelection
export type AppState = "locked" | "cinematic" | "profileSelection" | "main" | "decoy";

interface AppContextProps {
  appState: AppState;
  setAppState: (state: AppState) => void;
  currentUser: UserProfile;
  currentUserId: UserID | null;
  setCurrentUser: (user: UserProfile) => void;
  unlockMain: () => void;
  unlockDecoy: () => void;
  lockApp: () => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  // Start directly at locked — no splash on open, pure black lock screen
  const [appState, setAppState] = useState<AppState>("locked");
  const [currentUser, setCurrentUser] = useState<UserProfile>(null);

  const currentUserId = currentUser === "Aakash" ? USERS.AAKASH : currentUser === "Heli" ? USERS.HELI : null;

  // PIN 1816 → cinematic splash → then profileSelection (splash calls setAppState("profileSelection"))
  const unlockMain = () => setAppState("cinematic");
  const unlockDecoy = () => setAppState("decoy");
  const lockApp = () => {
    setAppState("locked");
    setCurrentUser(null);
  };

  return (
    <AppContext.Provider
      value={{ 
        appState, 
        setAppState, 
        currentUser, 
        currentUserId,
        setCurrentUser, 
        unlockMain, 
        unlockDecoy, 
        lockApp 
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
