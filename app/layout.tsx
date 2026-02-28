import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Henry Chatbot — AI Support Agent Builder",
  description: "Build AI chatbots trained on your docs. Better than Tidio, cheaper than Intercom.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
