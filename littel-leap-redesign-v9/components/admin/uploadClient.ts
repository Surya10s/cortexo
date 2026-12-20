// Browser-side helpers for the admin image inputs.

/** Downscale big photos (max 2000px, WebP) before upload: faster, and under hosting body limits. */
export async function shrinkImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file; // GIF/AVIF are sent untouched
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size <= 1_500_000) { bmp.close(); return file; }
    const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/webp", 0.86));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}

/** Uploads one image through our own /api/admin/upload (the Cloudinary secret never reaches the browser). */
export async function uploadToCloudinary(file: File, folder: string): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file");
  if (file.size > 30 * 1024 * 1024) throw new Error("File is too big (over 30 MB)");
  const small = await shrinkImage(file);
  if (small.size > 4 * 1024 * 1024) throw new Error("Image is still over 4 MB after resizing. Choose a smaller one.");
  const fd = new FormData();
  fd.append("file", small);
  fd.append("folder", folder);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Upload failed (${res.status})`);
  return data.url as string;
}

export const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif";
