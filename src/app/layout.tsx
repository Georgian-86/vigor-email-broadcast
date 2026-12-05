import type { Metadata, Viewport } from "next";
import { fontMono, fontSans } from "./fonts";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getTheme } from "@/lib/theme-server";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Vigor Outreach", template: "%s · Vigor Outreach" },
  description: "Internal cold-email outreach tool",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Theme comes from a cookie so the server renders it: no flash, no client script.
  const theme = await getTheme();
  return (
    <html lang="en" data-theme={theme === "light" ? "light" : undefined} className={`${fontSans.variable} ${fontMono.variable}`}>
      <body>
        <TooltipProvider>
          <Toaster>{children}</Toaster>
        </TooltipProvider>
      </body>
    </html>
  );
}
