import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = "https://lucianolocacoes.com.br";
const ogImage = `${siteUrl}/images/truck-sunset-front.jpg`;

export const metadata: Metadata = {
  title: "Luciano Locações | Frota corporativa para grandes operações",
  description:
    "Locação por contrato de caminhões Volkswagen 6.170 para indústrias e empresas de construção em todo o Brasil.",
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Luciano Locações",
    title: "Luciano Locações | Frota corporativa para grandes operações",
    description:
      "Locação por contrato de caminhões Volkswagen 6.170 para indústrias e empresas de construção em todo o Brasil.",
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: "Caminhão Volkswagen 6.170 da Luciano Locações em rodovia ao pôr do sol",
      },
    ],
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Luciano Locações | Frota corporativa para grandes operações",
    description:
      "Locação por contrato de caminhões Volkswagen 6.170 para indústrias e empresas de construção em todo o Brasil.",
    images: [ogImage],
  },
};

export const viewport: Viewport = {
  themeColor: "#10131A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
