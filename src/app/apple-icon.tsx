import { ImageResponse } from "next/og";
import { AppIconArt } from "@/lib/app-icon";

// Home-screen icon for iOS "Add to Home Screen" (Next.js convention: app/apple-icon.tsx)
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
    return new ImageResponse(<AppIconArt size={180} />, size);
}