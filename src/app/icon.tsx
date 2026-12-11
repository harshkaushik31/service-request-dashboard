import { ImageResponse } from "next/og";
import { AppIconArt } from "@/lib/app-icon";

// Browser tab favicon (Next.js file convention: app/icon.tsx)
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<AppIconArt size={32} />, size);
}