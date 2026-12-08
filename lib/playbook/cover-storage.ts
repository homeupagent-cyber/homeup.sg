import { createServiceClient } from "@/lib/supabase/service";
import { tiktokCoverFileName, tiktokVideoId } from "@/lib/playbook/embed";

/**
 * Video covers live in our own storage so they never expire.
 *
 * TikTok cover links are signed and stop working after a few months, and TikTok's
 * oEmbed no longer returns a cover at all. A TikTok cover is saved as
 * playbook/video-thumbnails/tiktok-<id>.jpg: the public pages try that path first
 * for any TikTok video, so one upload fixes the cover everywhere the video appears
 * (agent profiles, the Playbook rail, the sheet catalogue).
 */

const BUCKET = "listing-images";
const VIDEO_THUMBS = "playbook/video-thumbnails";
const OTHER_THUMBS = "playbook/thumbnails";
export const MAX_COVER_BYTES = 5 * 1024 * 1024;

function coverPath(videoUrl: string, contentType: string): { path: string; replaceable: boolean } {
  const ttId = tiktokVideoId(videoUrl);
  if (ttId) return { path: `${VIDEO_THUMBS}/${tiktokCoverFileName(ttId)}`, replaceable: true };
  const ext = contentType.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
  return {
    path: `${OTHER_THUMBS}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`,
    replaceable: false,
  };
}

/** Save a cover image and return its public URL (with a version tag so a replaced cover shows at once). */
export async function storeVideoCover(
  videoUrl: string,
  bytes: ArrayBuffer | Buffer,
  contentType: string,
): Promise<string> {
  if (!contentType.startsWith("image/")) throw new Error("Please upload an image file.");
  if (bytes.byteLength > MAX_COVER_BYTES) throw new Error("Cover image must be 5 MB or smaller.");

  const supabase = createServiceClient();
  const { path, replaceable } = coverPath(videoUrl, contentType);
  const { error } = await supabase.storage.from(BUCKET).upload(path, bytes, {
    contentType,
    upsert: replaceable,
    // Replaceable TikTok covers keep one path, so keep the cache short enough
    // that a new upload shows up on the fallback path within the hour.
    cacheControl: replaceable ? "3600" : "31536000",
  });
  if (error) throw new Error(error.message);

  const { publicUrl } = supabase.storage.from(BUCKET).getPublicUrl(path).data;
  return replaceable ? `${publicUrl}?v=${Date.now()}` : publicUrl;
}

/**
 * If a cover came back as a remote TikTok link (which will expire), copy it into
 * our storage and return the permanent URL. Anything else is returned unchanged.
 */
export async function keepRemoteCover(videoUrl: string, coverUrl: string): Promise<string> {
  const cover = coverUrl.trim();
  if (!cover || !/tiktokcdn/i.test(cover) || !tiktokVideoId(videoUrl)) return cover;
  try {
    const res = await fetch(cover, { headers: { Accept: "image/*" } });
    const type = (res.headers.get("content-type") ?? "").split(";")[0];
    if (!res.ok || !type.startsWith("image/")) return "";
    return await storeVideoCover(videoUrl, await res.arrayBuffer(), type);
  } catch {
    return "";
  }
}
