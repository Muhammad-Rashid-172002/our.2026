import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/pinyon-script/400.css";
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "./globals.css";
import { loveStory } from "@/content/loveStory";

export const metadata: Metadata = {
  title: loveStory.site.title,
  description: loveStory.site.subtitle,
  robots: { index: false, follow: false }, // a private surprise — keep it out of search engines
};

export const viewport: Viewport = {
  themeColor: "#070204",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="grain antialiased locked">{children}</body>
    </html>
  );
}
