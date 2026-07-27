import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider, ThemeScript } from "@/contexts/ThemeContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { SavedPapersProvider } from "@/contexts/SavedPapersContext";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ScholarSearch",
  description: "Search academic papers across every field.",
  openGraph: {
    title: "ScholarSearch",
    description: "Search over a million academic papers by title, author, or institution.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "ScholarSearch",
    description: "Search over a million academic papers by title, author, or institution.",
  },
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
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <AuthProvider>
            <SavedPapersProvider>{children}</SavedPapersProvider>
          </AuthProvider>
        </ThemeProvider>
        <Footer />
      </body>
    </html>
  );
}