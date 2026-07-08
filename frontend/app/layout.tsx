import type { Metadata } from "next";
import "./globals.css";

/**
 * Root layout for the entire app.
 * This wraps every page — perfect place for global providers (like AuthContext).
 */
export const metadata: Metadata = {
  title: "Jira Clone — Project Management",
  description: "A simple Jira-like issue tracker built with Next.js and Spring Boot",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
