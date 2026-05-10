"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export function useRealtime<T>(
  table: string,
  filter?: string,
  onInsert?: (payload: T) => void,
  onUpdate?: (payload: T) => void,
  onDelete?: (payload: T) => void
) {
  const supabase = createClient();

  useEffect(() => {
    const channel = supabase
      .channel(`realtime_${table}_${filter || "all"}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table, filter },
        (payload) => onInsert?.(payload.new as T)
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table, filter },
        (payload) => onUpdate?.(payload.new as T)
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table, filter },
        (payload) => onDelete?.(payload.old as T)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, filter, onInsert, onUpdate, onDelete, supabase]);
}
