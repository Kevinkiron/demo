import "./globals.css";

export const metadata = {
  title: "MedLogix ERP — Automated Medical Logistics",
  description:
    "Fully automated ERP for MRI machine logistics: AI dispatch, live tracking, e-signature POD, installation management.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
