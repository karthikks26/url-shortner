import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import Url from "@/lib/models/Url";

export async function GET(
  req: Request,
  // 1. Type params as a Promise
  { params }: { params: Promise<{ shortId: string }> } 
) {
  try {
    await connectToDatabase();

    // 2. Await the params before trying to read the shortId
    const { shortId } = await params; 

    const url = await Url.findOneAndUpdate(
      { shortId: shortId },
      { $inc: { clicks: 1 } }
    );

    // 3. Redirect to the original URL if found
    if (url && url.originalUrl) {
      return NextResponse.redirect(url.originalUrl);
    } else {
      console.log("URL not found in database.");
      return NextResponse.redirect(new URL("/", req.url));
    }
  } catch (error) {
    console.error("Redirect Error:", error);
    return NextResponse.redirect(new URL("/", req.url));
  }
}