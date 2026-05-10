"use client"

import { useEffect } from "react"
import { createClient } from "@/utils/supabase/client"

export default function TestPage(){

  useEffect(() => {

    const fetchData = async () => {

      const supabase = createClient()

      const { data, error } = await supabase
        .from("profiles")
        .select("*")

      console.log("Data from profiles:", data)
      console.log("Error if any:", error)
    }

    fetchData()

  }, [])

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white">
      <h1 className="text-2xl font-light tracking-widest text-cyan-400 mb-4 animate-pulse">HELI BABY CONNECTED</h1>
      <p className="text-white/40 text-sm">Check browser console for database output</p>
    </div>
  )
}
