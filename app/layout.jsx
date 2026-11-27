import './globals.css';

export const metadata = {
  title: 'ShieldScan | Automated Code Security & Dependency Auditor',
  description: 'Instant vulnerability detection, AI-era risk analysis, and short actionable fixes for your repositories.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0b0f19] text-slate-100 antialiased selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}

