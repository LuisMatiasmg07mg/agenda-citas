import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "Reserva tu hora · Kinésica Ñuñoa", template: "%s · Agenda Citas" },
  description: "Reserva tu hora de kinesiología o masaje en línea: elige servicio, día y hora en menos de un minuto.",
};

export const viewport: Viewport = { themeColor: "#f5f6f3" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={figtree.variable}>
      <body>{children}</body>
    </html>
  );
}
