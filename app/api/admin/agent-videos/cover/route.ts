import { requireAuth } from "@/lib/supabase/auth";
import { NextResponse } from "next/server";
import { getVideoPlatform } from "@/lib/playbook/embed";
import { storeVideoCover } from "@/lib/playbook/cover-storage";

/** Upload a cover image for a video. Returns { url } to save as the video's thumbnail. */
export async function POST(request: Request) {
  const { error } = await requireAuth();
  if (error) return error;

  const form = await request.formData();
  const file = form.get("file");
  const videoUrl = String(form.get("videoUrl") ?? "").trim();

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  if (getVideoPlatform(videoUrl) === "unknown") {
    return NextResponse.json({ error: "Add the video URL before uploading a cover." }, { status: 400 });
  }

  try {
    const url = await storeVideoCover(videoUrl, await file.arrayBuffer(), file.type || "image/jpeg");
    return NextResponse.json({ url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
