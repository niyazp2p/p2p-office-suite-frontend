import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const fontDisplay = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://office.p2psoftwares.com"),
  title: {
    default: "P2P Softwares | Enterprise Office Suite",
    template: "%s | P2P Softwares",
  },
  description:
    "Unified enterprise management platform for P2P Softwares: organization hierarchy, agile task management, timesheet scheduling, and HR portal.",
  keywords: [
    "P2P Softwares",
    "Office Suite",
    "Hierarchy Tree",
    "Gantt",
    "Kanban",
    "HR Portal",
  ],
  authors: [{ name: "P2P Softwares", url: "https://p2psoftwares.com" }],
  icons: {
    icon: "/p2plogo.png",
    shortcut: "/p2plogo.png",
    apple: "/p2plogo.png",
  },
  openGraph: {
    title: "P2P Softwares Office Suite",
    description: "Enterprise Workspace and People Operations",
    url: "https://office.p2psoftwares.com",
    siteName: "P2P Softwares",
    images: [
      {
        url: "/p2plogo.png",
        width: 800,
        height: 800,
        alt: "P2P Softwares Logo",
      },
    ],
    locale: "en_US",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fontSans.variable} ${fontDisplay.variable} ${fontMono.variable}`}
    >
      <body className="min-h-screen bg-p2p-canvas text-p2p-ink-primary font-sans antialiased">
       <AuthProvider>
        {children}
        </AuthProvider>
      </body>
    </html>
  );
}