import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://eco-diagnostico.local"
  ),
  title: {
    template: "%s | Eco Diagnóstico",
    default: "Eco Diagnóstico | Gestão e Avaliação ESG & Sustentabilidade",
  },
  description:
    "Plataforma inteligente de diagnóstico ambiental, avaliação de maturidade ESG, geração de planos estratégicos com Inteligência Artificial e relatórios de sustentabilidade corporativa.",
  keywords: [
    "Eco Diagnóstico",
    "Sustentabilidade",
    "ESG",
    "Diagnóstico Ambiental",
    "Gestão de Resíduos",
    "Eficiência Energética",
    "Consumo de Água",
    "Governança Ambiental",
    "Plano de Ação Sustentável",
    "Inteligência Artificial ESG",
  ],
  authors: [{ name: "Eco Diagnóstico" }],
  creator: "Eco Diagnóstico",
  publisher: "Eco Diagnóstico",
  applicationName: "Eco Diagnóstico",
  icons: {
    icon: "/folha.png",
    shortcut: "/folha.png",
    apple: "/folha.png",
  },
  openGraph: {
    title: "Eco Diagnóstico | Gestão e Avaliação ESG & Sustentabilidade",
    description:
      "Avalie o índice de sustentabilidade da sua instituição, acompanhe a evolução dos pilares e receba recomendações estratégicas com IA.",
    siteName: "Eco Diagnóstico",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "/folha.png",
        width: 512,
        height: 512,
        alt: "Logo Eco Diagnóstico",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Eco Diagnóstico | Gestão e Avaliação ESG & Sustentabilidade",
    description:
      "Sistema de diagnóstico e evolução da sustentabilidade para instituições e empresas.",
    images: ["/folha.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-br" className={`${inter.variable} font-sans h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ClerkProvider>{children}</ClerkProvider>
      </body>
    </html>
  );
}
