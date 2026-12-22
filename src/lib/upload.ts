// sends a picture to our own /api/upload route, which forwards it to imgbb
export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file");
  if (file.size > 4 * 1024 * 1024) throw new Error("Image is too big, max 4 MB");
  const body = new FormData();
  body.append("image", file);
  const res = await fetch("/api/upload", { method: "POST", body });
  const data = (await res.json().catch(() => ({}))) as { url?: string; message?: string };
  if (!res.ok || !data.url) throw new Error(data.message || "Upload failed, try again");
  return data.url;
}
