export function cldImageUrl(publicId: string, width = 800): string {
  if (!publicId) return "";
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";
  if (!cloudName) return "";
  return `https://res.cloudinary.com/${cloudName}/image/upload/c_fill,w_${width},q_auto,f_auto/${publicId}`;
}
