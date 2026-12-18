import type { Metadata } from "next";
import "../dist/styles.css";
import ClientEnhancements from "./client-enhancements";

export const metadata: Metadata = {
  title: "Abhi Arya Photographer Studio | Wedding & Family Photography",
  description:
    "Abhi Arya Photographer Studio in North Cheam, Surrey. Wedding photography, videography, editing and family portraits.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="m-2 flex min-h-screen flex-col gap-2 bg-[#F4F1EA] p-2 text-stone-900 antialiased">
        <ClientEnhancements />
        {children}
      </body>
    </html>
  );
}
