"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";

export function useStorage(bucket: string) {
  const [uploading, setUploading] = useState(false);
  const supabase = createClient();

  const uploadFile = async (file: File, path: string) => {
    setUploading(true);
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file, {
          cacheControl: "3600",
          upsert: true,
        });

      if (error) throw error;
      
      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(data.path);

      return publicUrl;
    } catch (err) {
      console.error("Upload error:", err);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  return { uploadFile, uploading };
}
