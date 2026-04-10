// app/api/shorten/route.ts
import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import Url from "@/lib/models/Url";
import { nanoid } from "nanoid";

export async function POST(req: Request) {
  try {
    const { originalUrl } = await req.json();

    if (!originalUrl) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    // Basic URL validation
    const urlPattern = new RegExp('^(https?:\\/\\/)');
    if (!urlPattern.test(originalUrl)) {
      return NextResponse.json({ error: "Invalid URL. Must include http:// or https://" }, { status: 400 });
    }

    await connectToDatabase();

    // Check if URL already exists to prevent duplicates
    let existingUrl = await Url.findOne({ originalUrl });
    if (existingUrl) {
      return NextResponse.json(existingUrl, { status: 200 });
    }

    // Generate short ID
    const shortId = nanoid(3); 

    const newUrl = await Url.create({
      originalUrl,
      shortId,
    });

    return NextResponse.json(newUrl, { status: 201 });
  } catch (error) {
    console.error("Error creating short URL:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
