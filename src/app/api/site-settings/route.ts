import { NextResponse } from "next/server";
import { getSiteSections } from "@/lib/site-content";

export async function GET() {
  try {
    const sections = await getSiteSections();
    return NextResponse.json(sections);
  } catch (error) {
    console.error("Failed to fetch site settings:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}
