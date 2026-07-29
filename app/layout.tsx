import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { GrowthProvider } from "@/features/growth/GrowthProvider";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  title: "Sprout",
  description: "Your AI growth companion",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={nunito.className}>
      <body className="antialiased">
        <GrowthProvider>{children}</GrowthProvider>
      </body>
    </html>
  );
}
