export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export function cloudName(): string {
  return process.env.CLOUDINARY_CLOUD_NAME ?? "";
}

/** Delete one or more assets by Cloudinary public id. No-op when not configured. */
export async function deleteCloudinaryAssets(publicIds: string[]): Promise<void> {
  const ids = publicIds.filter(Boolean);
  if (ids.length === 0 || !isCloudinaryConfigured()) return;

  const { v2: cloudinary } = await import("cloudinary");
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  try {
    await cloudinary.api.delete_resources(ids, { invalidate: true });
  } catch (err) {
    console.error("[Cloudinary] delete failed:", err);
  }
}

/** Build a responsive CldImage srcSet-friendly URL for a public id (or empty when unconfigured). */
export function cldImageUrl(publicId: string, width = 800): string {
  if (!isCloudinaryConfigured()) return "";
  return `https://res.cloudinary.com/${cloudName()}/image/upload/c_fill,w_${width},q_auto,f_auto/${publicId}`;
}
