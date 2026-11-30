import './globals.css';

export const metadata = {
  title: 'ShieldScan | Automated Code Security & Dependency Auditor',
  description: 'Instant vulnerability detection, AI-era risk analysis, and short actionable fixes for your repositories.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-indigo-500 selection:text-white transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}

