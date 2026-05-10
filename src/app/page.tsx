"use client";

import { useAppContext } from "@/context/AppContext";
import LockScreen from "@/components/LockScreen";
import CinematicSplash from "@/components/CinematicSplash";
import ProfileSelection from "@/components/ProfileSelection";
import MainApp from "@/components/MainApp";

export default function RootPage() {
  const { appState } = useAppContext();

  if (appState === "locked") return <LockScreen />;
  if (appState === "cinematic") return <CinematicSplash />;
  if (appState === "profileSelection") return <ProfileSelection />;
  if (appState === "main") return <MainApp />;

  // decoy / safety net
  return <LockScreen />;
}
