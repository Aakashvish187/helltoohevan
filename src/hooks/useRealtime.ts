"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export function useRealtime<T>(
  table: string,
  onInsert?: (payload: T) => void,
  onUpdate?: (payload: T) => void,
  onDelete?: (payload: T) => void
) {
  const supabase = createClient();

  useEffect(() => {
    const channel = supabase
      .channel(`realtime_${table}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table },
        (payload) => onInsert?.(payload.new as T)
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table },
        (payload) => onUpdate?.(payload.new as T)
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table },
        (payload) => onDelete?.(payload.old as T)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, onInsert, onUpdate, onDelete, supabase]);
}
