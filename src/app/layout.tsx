import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { VisualEditsMessenger } from "orchids-visual-edits";
import { AuthProvider } from "@/providers/AuthProvider";
import { CreatorModalProvider } from "@/contexts/CreatorModalContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hittr | Parlays ranked by performance",
  description: "Hittr is a creator-driven parlay marketplace where picks earn trust through real results, not fake expert claims.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${plusJakartaSans.variable} ${inter.variable} antialiased font-sans`}
      >
        <AuthProvider>
          <CreatorModalProvider>
            {children}
          </CreatorModalProvider>
        </AuthProvider>
        <VisualEditsMessenger />
      </body>
    </html>
  );
}
