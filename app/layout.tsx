import type { Metadata } from "next";
import "./style.css";
export const metadata: Metadata = { title: "SANZ PANEL", description: "Bot management panel" };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="id"><body>{children}</body></html>;
}
