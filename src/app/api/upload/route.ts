import { NextResponse } from "next/server";

const MAX_SIZE = 4 * 1024 * 1024;

// sends the file to imgbb from the server so the api key never reaches the browser
export async function POST(request: Request) {
  // only our own pages can use this, so nobody else burns the imgbb key
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) {
    return NextResponse.json({ message: "Not allowed" }, { status: 403 });
  }

  const key = process.env.IMGBB_API_KEY;
  if (!key) return NextResponse.json({ message: "Image upload is not set up yet" }, { status: 500 });

  const full = new URL(request.url).searchParams.has("full");
  const form = await request.formData().catch(() => null);
  const file = form?.get("image");
  if (!(file instanceof File)) return NextResponse.json({ message: "No image found in the request" }, { status: 400 });
  if (!file.type.startsWith("image/")) return NextResponse.json({ message: "Only image files please" }, { status: 400 });
  if (file.size > MAX_SIZE) return NextResponse.json({ message: "Image is too big, max 4 MB" }, { status: 400 });

  const body = new FormData();
  body.append("image", file);

  try {
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body });
    const data = await res.json();
    if (!res.ok || !data?.data?.url) {
      // imgbb's own error text is not for people
      console.error("imgbb upload failed:", data?.error?.message);
      return NextResponse.json({ message: "Couldn't upload the photo. Try a smaller image" }, { status: 502 });
    }
    return NextResponse.json({ url: (!full && data.data.display_url) || data.data.url });
  } catch {
    return NextResponse.json({ message: "Couldn't reach the image host, try again" }, { status: 502 });
  }
}
