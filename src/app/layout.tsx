import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "lenis/dist/lenis.css";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import SplashCursor from "@/components/SplashCursor";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tejaswi Sen | Full-Stack & Creative Developer",
  description:
    "Portfolio of Tejaswi Sen, a developer focused on building applications, designing APIs, integrating modern technologies, and creating reliable solutions.",
  keywords: ["Tejaswi Sen", "MERN Stack", "Next.js", "React", "Node.js", "Full-Stack Developer", "Creative Developer"],
  authors: [{ name: "Tejaswi Sen", url: "https://tejaswisen.dev" }],
  openGraph: {
    title: "Tejaswi Sen — Developer Portfolio",
    description: "Building applications, designing APIs, and creating reliable solutions through clean code.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="relative bg-black text-[#ededed] antialiased selection:bg-sky-500/30 selection:text-white">
        <SplashCursor
          rainbow={false}
          colors={["#B7471F", "#E86A33", "#FF8C42"]}
          theme="dark"
          size={0.55}
          force={0.75}
          swirl={2.5}
          trail={0.55}
          clickSplash={true}
          colorSpeed={0.8}
          intensity={0.38}
          momentum={0.85}
          shading={1}
          glow={0.1}
          quality="high"
          intro={true}
          contained={false}
          zIndex={10060}
        />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
        <div className="dark-reveal-vignette" aria-hidden="true" />
      </body>
    </html>
  );
}
