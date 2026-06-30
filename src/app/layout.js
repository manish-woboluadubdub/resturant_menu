import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "../styles/templates.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "DishCraft | Dynamic AI Restaurant Menu Creator",
  description: "Upload and scan physical menus, separate dishes automatically, and showcase them in mouth-watering, mobile-optimized designs.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
