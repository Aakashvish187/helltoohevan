"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";
import { USERS } from "@/lib/constants";

export type Story = {
  id: string;
  user_id: string;
  media_url: string;
  caption?: string;
  created_at: string;
  expires_at: string;
};

// Preloaded local stories as seed data (always present)
const SEED_STORIES: Story[] = [
  {
    id: "seed-heli-1",
    user_id: USERS.HELI,
    media_url: "/photos/heli1.jpeg",
    caption: "Golden moment",
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "seed-heli-2",
    user_id: USERS.HELI,
    media_url: "/photos/heli2.jpeg",
    caption: "Always",
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "seed-heli-3",
    user_id: USERS.HELI,
    media_url: "/photos/heli3.jpeg",
    caption: "Our universe",
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "seed-aakash-1",
    user_id: USERS.AAKASH,
    media_url: "/photos/aakash1.png",
    caption: "Here",
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  },
];

export function useStories() {
  const supabase = createClient();
  const [stories, setStories] = useState<Story[]>(SEED_STORIES);
  const [uploading, setUploading] = useState(false);
  const [dbAvailable, setDbAvailable] = useState(false);

  // Filter out expired stories
  const filterActive = (list: Story[]) => {
    const now = Date.now();
    return list.filter((s) => new Date(s.expires_at).getTime() > now);
  };

  // Merge DB stories with seeds (seeds always show)
  const mergeStories = useCallback((dbStories: Story[]) => {
    setStories(filterActive([...SEED_STORIES, ...dbStories]));
  }, []);

  useEffect(() => {
    let active = true;
    const channelName = `stories_realtime_${Math.random().toString(36).slice(2, 9)}`;
    const channel = supabase.channel(channelName);

    const init = async () => {
      // Try to fetch from DB — gracefully degrade if table doesn't exist yet
      const { data, error } = await supabase
        .from("stories")
        .select("*")
        .gt("expires_at", new Date().toISOString())
        .order("created_at", { ascending: true });

      if (!active) return;

      if (!error && data) {
        setDbAvailable(true);
        mergeStories(data as Story[]);

        // Subscribe to realtime inserts / deletes
        channel
          .on(
            "postgres_changes",
            { event: "INSERT", schema: "public", table: "stories" },
            (payload) => {
              if (!active) return;
              const newStory = payload.new as Story;
              if (new Date(newStory.expires_at).getTime() > Date.now()) {
                setStories((prev) => [...prev, newStory]);
              }
            }
          )
          .on(
            "postgres_changes",
            { event: "DELETE", schema: "public", table: "stories" },
            (payload) => {
              if (!active) return;
              setStories((prev) =>
                prev.filter((s) => s.id !== (payload.old as Story).id)
              );
            }
          )
          .subscribe();
      }
    };

    init();
    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [supabase, mergeStories]);

  const uploadStory = useCallback(
    async (file: File, userId: string, caption?: string): Promise<boolean> => {
      setUploading(true);
      try {
        // Upload to Supabase storage (bucket: stories)
        const ext = file.name.split(".").pop() ?? "jpg";
        const path = `${userId}/${Date.now()}.${ext}`;

        const { data: storageData, error: storageErr } = await supabase.storage
          .from("stories")
          .upload(path, file, { cacheControl: "3600", upsert: false });

        if (storageErr) throw storageErr;

        const {
          data: { publicUrl },
        } = supabase.storage.from("stories").getPublicUrl(storageData.path);

        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

        const { error: insertErr } = await supabase.from("stories").insert({
          user_id: userId,
          media_url: publicUrl,
          caption,
          expires_at: expiresAt,
          // room_id: ROOM_ID, // Adding room_id if table supports it, but ignoring for now to avoid errors if not.
        });

        if (insertErr) throw insertErr;
        return true;
      } catch (err) {
        console.error("Story upload failed:", err);
        // Optimistic local add if DB unavailable
        const localUrl = URL.createObjectURL(file);
        setStories((prev) => [
          ...prev,
          {
            id: `local-${Date.now()}`,
            user_id: userId,
            media_url: localUrl,
            caption,
            created_at: new Date().toISOString(),
            expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          },
        ]);
        return false;
      } finally {
        setUploading(false);
      }
    },
    [supabase]
  );

  // Group stories by user_id
  const grouped = stories.reduce<Record<string, Story[]>>((acc, s) => {
    if (!acc[s.user_id]) acc[s.user_id] = [];
    acc[s.user_id].push(s);
    return acc;
  }, {});

  return { stories, grouped, uploading, dbAvailable, uploadStory };
}
