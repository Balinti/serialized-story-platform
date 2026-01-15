import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Serialized Story Platform",
  description: "A creator-first serialized fiction platform where authors publish episodes, readers can try instantly, and creators can monetize via memberships.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
