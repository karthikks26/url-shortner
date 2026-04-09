import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import Url from "@/lib/models/Url";

// 1. ADD THIS LINE: Tell Next.js not to statically generate this route at build time
export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ shortId: string }> } 
) {
  try {
    await connectToDatabase();

    const { shortId } = await params; 

    const url = await Url.findOneAndUpdate(
      { shortId: shortId },
      { $inc: { clicks: 1 } }
    );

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
