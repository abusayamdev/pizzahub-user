import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/layout/navbar";
import "./globals.css";
import Footer from "@/components/layout/footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PizzaHub | Fresh Pizza, Delivered",
    template: "%s | PizzaHub",
  },
  description:
    "Discover local pizza restaurants, explore delicious menus, and find your favorite pizza with PizzaHub.",
  applicationName: "PizzaHub",
  keywords: ["PizzaHub", "Pizza", "Pizza restaurants", "Online food ordering"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Navbar />
        {children}
        <Footer/>
        
      </body>
    </html>
  );
}
