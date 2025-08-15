import { NextResponse } from "next/server"
import data from "./version-position-Win_x64.json"

export async function GET() {
  return NextResponse.json(data)
  // try {
  //   const response = await fetch(
  //     "https://raw.githubusercontent.com/vikyd/chromium-history-version-position/master/json/ver-pos-os/version-position-Win_x64.json",
  //     {
  //       next: { revalidate: 600 }, // Cache for 10 minutes
  //     },
  //   )

  //   if (!response.ok) {
  //     throw new Error("Failed to fetch chromium history versions")
  //   }

  //   const data = await response.json()
  //   return NextResponse.json(data)
  // } catch (error) {
  //   console.error("Error fetching chromium history versions:", error)
  //   return NextResponse.json({ error: "Failed to fetch Chromium versions" }, { status: 500 })
  // }
}
