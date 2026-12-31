import { isPolish } from "@/lib/portfolio-language"
import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Demigod Portfolio CMS",
  description: "Portfolio gallery administration",
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={await isPolish() ? "pl" : "en"}>
      <body>{children}</body>
    </html>
  )
}
