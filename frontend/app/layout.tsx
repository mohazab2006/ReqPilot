import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReqSpace",
  description: "AI-assisted requirements and traceability workspace",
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
