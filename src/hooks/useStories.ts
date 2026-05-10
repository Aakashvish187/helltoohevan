"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";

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
    user_id: "heli",
    media_url: "/photos/heli1.jpeg",
    caption: "Golden moment",
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "seed-heli-2",
    user_id: "heli",
    media_url: "/photos/heli2.jpeg",
    caption: "Always",
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "seed-heli-3",
    user_id: "heli",
    media_url: "/photos/heli3.jpeg",
    caption: "Our universe",
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "seed-aakash-1",
    user_id: "aakash",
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
    let channel: ReturnType<typeof supabase.channel> | null = null;

    const init = async () => {
      // Try to fetch from DB — gracefully degrade if table doesn't exist yet
      const { data, error } = await supabase
        .from("stories")
        .select("*")
        .gt("expires_at", new Date().toISOString())
        .order("created_at", { ascending: true });

      if (!error && data) {
        setDbAvailable(true);
        mergeStories(data as Story[]);

        // Subscribe to realtime inserts / deletes
        channel = supabase
          .channel("stories_realtime")
          .on(
            "postgres_changes",
            { event: "INSERT", schema: "public", table: "stories" },
            (payload) => {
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
              setStories((prev) =>
                prev.filter((s) => s.id !== (payload.old as Story).id)
              );
            }
          )
          .subscribe();
      }
      // If error, seeds remain and db stays unavailable — graceful fallback
    };

    init();
    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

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
