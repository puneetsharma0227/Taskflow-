import "./globals.css";

export const metadata = {
  title: "ResumeForge AI",
  description: "AI resume builder for ATS-optimized, job-targeted resumes.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
