import { NextResponse } from "next/server"

export async function GET() {
  try {
    const response = await fetch(
      "https://raw.githubusercontent.com/GoogleChromeLabs/chrome-for-testing/main/data/known-good-versions.json",
      {
        next: { revalidate: 600 }, // Cache for 10 minutes
      },
    )

    if (!response.ok) {
      throw new Error("Failed to fetch known good versions")
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching known good versions:", error)
    return NextResponse.json({ error: "Failed to fetch Chrome versions" }, { status: 500 })
  }
}
