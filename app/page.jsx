'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Copy, 
  ExternalLink, 
  Search, 
  Terminal, 
  Code2, 
  Package, 
  Sparkles,
  ArrowRight,
  UploadCloud,
  FileArchive,
  Link as LinkIcon,
  X,
  Download,
  Check,
  RefreshCw,
  Cpu,
  Layers,
  Lock,
  FileCode2,
  AlertCircle,
  Sun,
  Moon,
  Radar,
  Radio,
  Crosshair,
  Activity,
  Bug
} from 'lucide-react';

export default function SecurityScannerPage() {
  const [theme, setTheme] = useState('dark');
  const [activeTab, setActiveTab] = useState('url'); // 'url' or 'zip'
  const [repoUrl, setRepoUrl] = useState('');
  const [zipFile, setZipFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState(null);
  const [report, setReport] = useState(null);

  // Filters & Search
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('shieldscan-theme');
    if (saved) {
      setTheme(saved);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('shieldscan-theme', nextTheme);
  };

  const isDark = theme === 'dark';

  const scanSteps = [
    { title: 'Sandbox Environment', desc: 'Isolating ephemeral directory' },
    { title: 'Project Extraction', desc: 'Fetching source tree' },
    { title: 'SCA Package Audit', desc: 'Checking known CVE vulnerabilities' },
    { title: 'Semgrep Code Scan', desc: 'Auditing logic & OWASP rules' },
    { title: 'Synthesis & Cleanup', desc: 'Computing scores & removing sandbox' },
  ];

  const sampleRepos = [
    { label: 'expressjs/express', url: 'https://github.com/expressjs/express' },
    { label: 'lodash/lodash', url: 'https://github.com/lodash/lodash' },
    { label: 'juice-shop (OWASP demo)', url: 'https://github.com/juice-shop/juice-shop' }
  ];

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.zip')) {
        setZipFile(file);
        setError(null);
      } else {
        setError('Please drop a valid .ZIP file archive.');
      }
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.name.endsWith('.zip')) {
        setZipFile(file);
        setError(null);
      } else {
        setError('Please select a valid .ZIP file archive.');
      }
    }
  };

  const handleScan = async (e) => {
    if (e) e.preventDefault();

    if (activeTab === 'url' && !repoUrl.trim()) return;
    if (activeTab === 'zip' && !zipFile) {
      setError('Please select or drop a .ZIP file to audit.');
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);
    setCurrentStep(0);

    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < 4 ? prev + 1 : prev));
    }, 2800);

    try {
      let res;
      if (activeTab === 'zip') {
        const formData = new FormData();
        formData.append('file', zipFile);

        res = await fetch('/api/scan', {
          method: 'POST',
          body: formData,
        });
      } else {
        res = await fetch('/api/scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ repoUrl: repoUrl.trim() }),
        });
      }

      clearInterval(interval);
      setCurrentStep(4);

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to analyze project.');
      }

      setReport(json.data);
    } catch (err) {
      clearInterval(interval);
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const downloadReport = () => {
    if (!report) return;

    const markdownContent = `# 🛡️ Security Threat Audit Report
**Target:** ${report.repository}
**Date:** ${new Date(report.scannedAt).toLocaleString()}
**Overall Security Grade:** ${report.grade}

---

## Threat Summary
- **Total Issues Detected:** ${report.summary.total}
- **Critical CVEs:** ${report.summary.critical}
- **High Severity:** ${report.summary.high}
- **Medium Severity:** ${report.summary.medium}
- **Low Severity:** ${report.summary.low}

---

## Detailed Findings

${allFindings.map((f, i) => `### ${i + 1}. [${f.severity}] ${f.title}
- **Engine:** ${f.tool}
- **Category:** ${f.category}
- **Location:** \`${f.file}\` ${f.line ? `(Line ${f.line})` : ''}
- **Vulnerability Detail:** ${f.description}
- **Remediation Action:** \`${f.recommendation}\`
`).join('\n\n')}
`;

    const blob = new Blob([markdownContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `threat-report-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 2000);
  };

  const allFindings = report ? [
    ...report.findings.critical,
    ...report.findings.high,
    ...report.findings.medium,
    ...report.findings.low
  ] : [];

  const filteredFindings = allFindings.filter((item) => {
    const matchesSeverity = selectedSeverity === 'ALL' || item.severity === selectedSeverity;
    const matchesCategory = selectedCategory === 'ALL' || 
      (selectedCategory === 'DEPENDENCY' && item.category.includes('Dependency')) ||
      (selectedCategory === 'CODE' && item.category.includes('Code'));
    const matchesSearch = searchQuery === '' || 
      item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.file?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSeverity && matchesCategory && matchesSearch;
  });

  const getGradeTheme = (grade) => {
    if (grade.startsWith('A')) {
      return {
        text: 'text-emerald-500 dark:text-emerald-400',
        border: 'border-emerald-500/40',
        bg: 'bg-emerald-50 dark:bg-emerald-950/20',
        glow: 'glow-emerald',
      };
    }
    if (grade.startsWith('B')) {
      return {
        text: 'text-cyan-500 dark:text-cyan-400',
        border: 'border-cyan-500/40',
        bg: 'bg-cyan-50 dark:bg-cyan-950/20',
        glow: 'glow-cyber-cyan',
      };
    }
    if (grade === 'C') {
      return {
        text: 'text-amber-500 dark:text-amber-400',
        border: 'border-amber-500/40',
        bg: 'bg-amber-50 dark:bg-amber-950/20',
        glow: '',
      };
    }
    return {
      text: 'text-rose-500 dark:text-rose-400',
      border: 'border-rose-500/50',
      bg: 'bg-rose-50 dark:bg-rose-950/30',
      glow: 'glow-threat-red',
    };
  };

  const getSeverityBadge = (sev) => {
    switch (sev) {
      case 'CRITICAL':
        return isDark
          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-sm shadow-rose-500/20'
          : 'bg-rose-100 text-rose-700 border-rose-300';
      case 'HIGH':
        return isDark
          ? 'bg-orange-500/20 text-orange-300 border-orange-500/40 shadow-sm shadow-orange-500/20'
          : 'bg-orange-100 text-orange-700 border-orange-300';
      case 'MEDIUM':
        return isDark
          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
          : 'bg-amber-100 text-amber-700 border-amber-300';
      case 'LOW':
        return isDark
          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
          : 'bg-cyan-100 text-cyan-700 border-cyan-300';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className={`relative min-h-screen ${isDark ? 'dark-theme' : 'light-theme'} transition-colors duration-300 overflow-hidden`}>
      
      {/* 1. CYBER BACKGROUND: RADAR PULSE WAVES */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Animated Scanning Laser Beam */}
        <div className="absolute left-0 right-0 h-40 scan-laser animate-scanline opacity-75" />

        {/* Circular Radar Sweep Center */}
        <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full border border-indigo-500/10 animate-radar-pulse pointer-events-none" />
        <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full border border-cyan-500/10 animate-radar-pulse pointer-events-none delay-1000" />
        
        {/* Ambient Neon Threat Orbs */}
        {isDark && (
          <>
            <div className="absolute top-[-5%] left-[10%] w-[450px] h-[450px] bg-indigo-600/15 rounded-full blur-[140px]" />
            <div className="absolute top-[35%] right-[5%] w-[450px] h-[450px] bg-cyan-600/10 rounded-full blur-[140px]" />
            <div className="absolute bottom-[10%] left-[25%] w-[400px] h-[400px] bg-rose-600/10 rounded-full blur-[140px]" />
          </>
        )}
      </div>

      <div className="relative z-10 bg-cyber-grid min-h-screen">
        
        {/* High-Tech Telemetry Top Bar */}
        <div className={`border-b text-[10px] font-mono tracking-widest py-1.5 px-4 sm:px-8 flex items-center justify-between uppercase backdrop-blur-md ${
          isDark 
            ? 'bg-slate-950/80 border-indigo-500/20 text-indigo-400/80' 
            : 'bg-slate-100/90 border-indigo-200 text-indigo-700'
        }`}>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>RADAR // ACTIVE</span>
            </span>
            <span className="hidden sm:inline opacity-40">|</span>
            <span className="hidden sm:inline">HEURISTICS: OWASP_TOP10 + NPM_CVE</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:inline font-mono">SANDBOX: EPHEMERAL_ISOLATION</span>
            <span className="opacity-40">|</span>
            <span className="flex items-center gap-1 text-emerald-400 font-bold">
              <Radio className="w-3 h-3 animate-pulse" /> SCANNER ONLINE
            </span>
          </div>
        </div>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
          
          {/* Navigation Bar */}
          <header className={`relative flex flex-col sm:flex-row items-center justify-between gap-4 py-3.5 px-6 rounded-2xl border backdrop-blur-xl shadow-xl transition-all ${
            isDark 
              ? 'bg-slate-900/50 border-indigo-500/20 shadow-indigo-500/5' 
              : 'bg-white/80 border-slate-200 shadow-slate-200/50'
          }`}>
            
            {/* Tech Corner Reticles */}
            <div className="absolute top-1 left-1.5 text-indigo-500/30 text-[9px] font-mono">┌</div>
            <div className="absolute top-1 right-1.5 text-indigo-500/30 text-[9px] font-mono">┐</div>
            <div className="absolute bottom-1 left-1.5 text-indigo-500/30 text-[9px] font-mono">└</div>
            <div className="absolute bottom-1 right-1.5 text-indigo-500/30 text-[9px] font-mono">┘</div>

            <div className="flex items-center gap-3">
              <div className="relative p-2.5 rounded-xl bg-gradient-to-tr from-indigo-600 via-cyan-600 to-indigo-700 text-white shadow-lg shadow-cyan-500/25 ring-1 ring-cyan-400/30">
                <Radar className="w-5 h-5 animate-[spin_10s_linear_infinite]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className={`font-black text-xl tracking-tight ${
                    isDark 
                      ? 'bg-gradient-to-r from-white via-cyan-200 to-indigo-300 bg-clip-text text-transparent' 
                      : 'text-slate-900'
                  }`}>
                    ShieldScan
                  </span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                    isDark 
                      ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30' 
                      : 'bg-cyan-50 text-cyan-700 border-cyan-200'
                  }`}>
                    VULN_RADAR v2.2
                  </span>
                </div>
                <p className={`text-[11px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Automated Static Code & Dependency Threat Detection
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono font-semibold ${
                isDark 
                  ? 'bg-cyan-950/40 border-cyan-500/30 text-cyan-300' 
                  : 'bg-cyan-50 border-cyan-200 text-cyan-800'
              }`}>
                <Crosshair className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                <span>Detection Armed</span>
              </div>

              {/* Theme Toggle Button */}
              <button
                type="button"
                onClick={toggleTheme}
                className={`p-2 rounded-xl border transition-all flex items-center gap-2 text-xs font-semibold ${
                  isDark
                    ? 'bg-slate-800/80 hover:bg-slate-800 border-white/[0.1] text-amber-300 hover:text-amber-200'
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700 hover:text-slate-900 shadow-sm'
                }`}
                title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
              >
                {isDark ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span className="text-[11px] text-slate-300">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-indigo-600" />
                    <span className="text-[11px] text-slate-700">Dark</span>
                  </>
                )}
              </button>
            </div>
          </header>

          {/* Hero Banner with Cyber Threat Theme */}
          <section className="text-center space-y-4 pt-2 sm:pt-4">
            <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-mono font-semibold shadow-sm backdrop-blur ${
              isDark 
                ? 'bg-indigo-950/50 border-indigo-500/40 text-cyan-300' 
                : 'bg-indigo-50 border-indigo-200 text-indigo-700'
            }`}>
              <Bug className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
              <span>Vulnerability Radar • Zero-Noise Detection Engine</span>
            </div>

            <h1 className={`text-4xl sm:text-6xl font-black tracking-tight leading-[1.1] ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              Detect Code Flaws & Risky Packages <br />
              <span className="bg-gradient-to-r from-cyan-400 via-indigo-300 to-pink-400 bg-clip-text text-transparent">
                Before Attackers Find Them
              </span>
            </h1>

            <p className={`max-w-2xl mx-auto text-sm sm:text-base leading-relaxed ${
              isDark ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Paste any GitHub repository or drop your project ZIP. ShieldScan spins up an isolated sandbox, audits vulnerabilities, and returns exact 1-line remediation commands.
            </p>
          </section>

          {/* High-Tech Input Card with Reticle Corners */}
          <section className={`relative rounded-3xl border p-6 sm:p-8 backdrop-blur-2xl shadow-2xl space-y-6 ${
            isDark 
              ? 'bg-slate-900/60 border-indigo-500/30 glow-indigo' 
              : 'bg-white border-slate-200 shadow-slate-200/60'
          }`}>
            
            {/* HUD Corner Tech Accents */}
            <div className="absolute top-2 left-2 text-cyan-400/40 text-xs font-mono select-none">┌ [TARGET_ZONE]</div>
            <div className="absolute top-2 right-2 text-cyan-400/40 text-xs font-mono select-none">┐</div>
            <div className="absolute bottom-2 left-2 text-cyan-400/40 text-xs font-mono select-none">└</div>
            <div className="absolute bottom-2 right-2 text-cyan-400/40 text-xs font-mono select-none">┘ [READY]</div>

            {/* Segmented Switcher */}
            <div className={`flex items-center p-1.5 rounded-2xl border max-w-md mx-auto shadow-inner ${
              isDark ? 'bg-slate-950/80 border-indigo-500/20' : 'bg-slate-100 border-slate-200'
            }`}>
              <button
                type="button"
                onClick={() => { setActiveTab('url'); setError(null); }}
                className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  activeTab === 'url' 
                    ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-lg shadow-cyan-600/30 ring-1 ring-white/20' 
                    : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LinkIcon className="w-4 h-4" />
                <span>Public GitHub Repo</span>
              </button>
              
              <button
                type="button"
                onClick={() => { setActiveTab('zip'); setError(null); }}
                className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  activeTab === 'zip' 
                    ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-lg shadow-cyan-600/30 ring-1 ring-white/20' 
                    : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileArchive className="w-4 h-4" />
                <span>Upload ZIP (Private)</span>
              </button>
            </div>

            {/* Mode 1: URL Input */}
            {activeTab === 'url' && (
              <form onSubmit={handleScan} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-cyan-400">
                      <Terminal className="w-4 h-4" />
                    </div>
                    <input
                      type="url"
                      required
                      value={repoUrl}
                      onChange={(e) => setRepoUrl(e.target.value)}
                      placeholder="https://github.com/organization/repository"
                      className={`w-full pl-11 pr-4 py-4 rounded-2xl text-sm font-mono transition-all border focus:outline-none focus:ring-2 focus:ring-cyan-500/60 ${
                        isDark 
                          ? 'bg-slate-950/80 border-indigo-500/30 text-slate-100 placeholder-slate-500 focus:border-cyan-400 shadow-inner' 
                          : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-cyan-500'
                      }`}
                    />
                  </div>
                  
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-8 py-4 bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2.5 shadow-xl shadow-cyan-600/30 disabled:opacity-50 text-sm hover:scale-[1.01] active:scale-[0.99] ring-1 ring-cyan-400/30"
                  >
                    <Radar className="w-4 h-4 animate-spin" />
                    <span>Run Threat Scan</span>
                  </button>
                </div>

                {/* Sample Shortcuts */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs pt-1">
                  <span className={`font-mono text-[11px] uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Target Pre-sets:
                  </span>
                  {sampleRepos.map((repo) => (
                    <button
                      key={repo.url}
                      type="button"
                      onClick={() => setRepoUrl(repo.url)}
                      className={`px-3 py-1 rounded-lg border transition-all font-mono text-[11px] ${
                        isDark 
                          ? 'bg-slate-950/60 hover:bg-indigo-950/60 border-indigo-500/20 text-cyan-300 hover:border-cyan-400/50' 
                          : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700 hover:text-indigo-600'
                      }`}
                    >
                      {repo.label}
                    </button>
                  ))}
                </div>
              </form>
            )}

            {/* Mode 2: Drag & Drop ZIP Upload */}
            {activeTab === 'zip' && (
              <div className="space-y-4">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect} 
                  accept=".zip" 
                  className="hidden" 
                />

                {!zipFile ? (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all ${
                      isDragging 
                        ? 'border-cyan-400 bg-cyan-950/30 scale-[1.01] shadow-xl' 
                        : isDark
                        ? 'border-indigo-500/30 hover:border-cyan-400/60 bg-slate-950/50 hover:bg-slate-950/80'
                        : 'border-slate-300 hover:border-indigo-400 bg-slate-50 hover:bg-slate-100/80'
                    }`}
                  >
                    <div className="p-4 rounded-2xl bg-cyan-500/10 text-cyan-400 inline-block mb-3 border border-cyan-500/30 shadow-inner">
                      <UploadCloud className="w-8 h-8 animate-pulse" />
                    </div>
                    <h3 className={`text-base font-bold font-mono ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      DROP YOUR PROJECT .ZIP ARCHIVE HERE
                    </h3>
                    <p className={`text-xs mt-1 max-w-sm mx-auto leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Audit private projects securely. Extracted in a temporary RAM-backed sandbox and wiped immediately after inspection.
                    </p>
                  </div>
                ) : (
                  <div className={`border rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl ${
                    isDark ? 'bg-slate-950/90 border-indigo-500/30' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <div className="flex items-center gap-3.5">
                      <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl ring-1 ring-cyan-500/30">
                        <FileArchive className="w-6 h-6" />
                      </div>
                      <div>
                        <div className={`font-bold font-mono text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>{zipFile.name}</div>
                        <div className={`text-xs font-mono ${isDark ? 'text-cyan-400/80' : 'text-slate-500'}`}>
                          {(zipFile.size / (1024 * 1024)).toFixed(2)} MB • READY FOR THREAT AUDIT
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => setZipFile(null)}
                        className={`p-2.5 rounded-xl transition-colors ${
                          isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200'
                        }`}
                        title="Remove file"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleScan}
                        disabled={loading}
                        className="flex-1 sm:flex-initial px-6 py-3 bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/30"
                      >
                        <Radar className="w-3.5 h-3.5 animate-spin" />
                        <span>Audit Target</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

          </section>

          {/* Threat Scanner Active Progress Pipeline */}
          {loading && (
            <section className={`border rounded-3xl p-8 backdrop-blur-2xl shadow-2xl space-y-6 glow-cyber-cyan ${
              isDark ? 'bg-slate-900/80 border-cyan-500/40' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 ring-1 ring-cyan-500/30">
                    <Activity className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className={`text-base font-bold font-mono tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      THREAT RADAR IN PROGRESS
                    </h3>
                    <p className={`text-xs font-mono ${isDark ? 'text-cyan-400/80' : 'text-slate-500'}`}>
                      Deep AST parsing & CVE signature matching...
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950/80 px-3 py-1 rounded-full border border-cyan-500/30 shadow-inner">
                  STAGE {currentStep + 1} // 5
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
                {scanSteps.map((step, idx) => {
                  const isDone = idx < currentStep;
                  const isCurrent = idx === currentStep;
                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        isDone
                          ? isDark ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300' : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : isCurrent
                          ? isDark ? 'bg-cyan-950/50 border-cyan-400 text-cyan-200 ring-2 ring-cyan-500/30 animate-pulse' : 'bg-cyan-50 border-cyan-300 text-cyan-800'
                          : isDark ? 'bg-slate-950/50 border-white/[0.04] text-slate-500 opacity-50' : 'bg-slate-100 border-slate-200 text-slate-400 opacity-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : isCurrent ? (
                          <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin shrink-0" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-slate-500 shrink-0" />
                        )}
                        <div className="text-xs font-bold font-mono truncate">{step.title}</div>
                      </div>
                      <div className="text-[10px] opacity-80 leading-tight">{step.desc}</div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Threat Error Box */}
          {error && (
            <div className={`border rounded-3xl p-6 flex items-start gap-4 shadow-xl backdrop-blur ${
              isDark ? 'bg-rose-950/50 border-rose-500/50 text-rose-300 glow-threat-red' : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}>
              <AlertCircle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold text-sm font-mono uppercase tracking-wider">Audit Pipeline Aborted</div>
                <div className="text-xs leading-relaxed opacity-90">{error}</div>
              </div>
            </div>
          )}

          {/* Full Interactive Audit Dashboard */}
          {report && (
            <section className="space-y-8 animate-fadeIn">
              
              {/* Top Scorecard & Meta */}
              <div className={`relative rounded-3xl border p-6 sm:p-8 backdrop-blur-2xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 ${
                isDark 
                  ? `bg-slate-900/80 ${getGradeTheme(report.grade).border} ${getGradeTheme(report.grade).glow}` 
                  : `bg-white ${getGradeTheme(report.grade).border} shadow-slate-200/80`
              }`}>
                
                {/* Tech Reticles */}
                <div className="absolute top-2 left-2 text-cyan-400/40 text-xs font-mono select-none">┌ [SECURITY_POSTURE]</div>
                <div className="absolute bottom-2 right-2 text-cyan-400/40 text-xs font-mono select-none">┘ [VERIFIED]</div>

                <div className="space-y-2 text-center md:text-left">
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-mono ${
                    isDark ? 'bg-slate-950 border-cyan-500/30 text-cyan-300' : 'bg-slate-100 border-slate-200 text-slate-700'
                  }`}>
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                    <span>AUDIT_COMPLETE // NO_TRACE_LEFT</span>
                  </div>

                  <h2 className={`text-xl sm:text-2xl font-black font-mono break-all flex items-center justify-center md:justify-start gap-2 ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}>
                    <span>{report.repository}</span>
                    {report.repository.startsWith('http') && (
                      <a href={report.repository} target="_blank" rel="noreferrer" className="text-cyan-400 hover:text-cyan-300 transition-colors">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </h2>

                  <p className={`text-xs font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Generated: {new Date(report.scannedAt).toLocaleDateString()} @ {new Date(report.scannedAt).toLocaleTimeString()}
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  <button
                    type="button"
                    onClick={downloadReport}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-mono font-semibold flex items-center gap-2 transition-all hover:scale-105 ${
                      isDark 
                        ? 'bg-slate-950 hover:bg-slate-800 border-cyan-500/30 text-cyan-300 shadow-md' 
                        : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800 shadow-sm'
                    }`}
                    title="Export report in Markdown"
                  >
                    {downloadSuccess ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400">REPORT_EXPORTED</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>EXPORT .MD REPORT</span>
                      </>
                    )}
                  </button>

                  <div className={`flex items-center gap-4 px-6 py-4 rounded-2xl border shadow-inner ${
                    isDark ? 'bg-slate-950/90 border-cyan-500/20' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <div className="text-right font-mono">
                      <div className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        SECURITY GRADE
                      </div>
                      <div className="text-[10px] text-slate-400 font-medium">
                        {report.summary.critical === 0 ? 'DEFENSE_READY' : 'ACTION_REQUIRED'}
                      </div>
                    </div>
                    <div className={`text-5xl font-black px-4 py-1.5 rounded-2xl border ${getGradeTheme(report.grade).text} ${getGradeTheme(report.grade).border} ${getGradeTheme(report.grade).bg}`}>
                      {report.grade}
                    </div>
                  </div>
                </div>
              </div>

              {/* Severity Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className={`border rounded-2xl p-5 text-center shadow-lg backdrop-blur transition-all ${
                  isDark ? 'bg-slate-900/60 border-rose-500/30 hover:border-rose-500/60' : 'bg-white border-rose-200'
                }`}>
                  <div className="text-[11px] font-mono font-bold text-rose-500 uppercase tracking-wider flex items-center justify-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                    <span>Critical</span>
                  </div>
                  <div className="text-3xl font-black font-mono text-rose-500 mt-2">{report.summary.critical}</div>
                  <div className={`text-[10px] font-mono mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Exploitable CVEs</div>
                </div>

                <div className={`border rounded-2xl p-5 text-center shadow-lg backdrop-blur transition-all ${
                  isDark ? 'bg-slate-900/60 border-orange-500/30 hover:border-orange-500/60' : 'bg-white border-orange-200'
                }`}>
                  <div className="text-[11px] font-mono font-bold text-orange-500 uppercase tracking-wider flex items-center justify-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                    <span>High Risk</span>
                  </div>
                  <div className="text-3xl font-black font-mono text-orange-500 mt-2">{report.summary.high}</div>
                  <div className={`text-[10px] font-mono mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Severe code flaws</div>
                </div>

                <div className={`border rounded-2xl p-5 text-center shadow-lg backdrop-blur transition-all ${
                  isDark ? 'bg-slate-900/60 border-amber-500/30 hover:border-amber-500/60' : 'bg-white border-amber-200'
                }`}>
                  <div className="text-[11px] font-mono font-bold text-amber-500 uppercase tracking-wider flex items-center justify-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span>Medium Risk</span>
                  </div>
                  <div className="text-3xl font-black font-mono text-amber-500 mt-2">{report.summary.medium}</div>
                  <div className={`text-[10px] font-mono mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Best-practice issues</div>
                </div>

                <div className={`border rounded-2xl p-5 text-center shadow-lg backdrop-blur transition-all ${
                  isDark ? 'bg-slate-900/60 border-cyan-500/30 hover:border-cyan-500/60' : 'bg-white border-cyan-200'
                }`}>
                  <div className="text-[11px] font-mono font-bold text-cyan-500 uppercase tracking-wider flex items-center justify-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-500" />
                    <span>Low / Info</span>
                  </div>
                  <div className="text-3xl font-black font-mono text-cyan-500 mt-2">{report.summary.low}</div>
                  <div className={`text-[10px] font-mono mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Informational items</div>
                </div>
              </div>

              {/* Distribution Bar */}
              {allFindings.length > 0 && (
                <div className="space-y-1.5">
                  <div className={`flex items-center justify-between text-[11px] font-mono font-semibold ${isDark ? 'text-cyan-400/80' : 'text-slate-600'}`}>
                    <span>THREAT RATIO DISTRIBUTION</span>
                    <span>{allFindings.length} TOTAL ANOMALIES</span>
                  </div>
                  <div className={`h-2.5 w-full rounded-full overflow-hidden flex border ${
                    isDark ? 'bg-slate-950 border-cyan-500/20 shadow-inner' : 'bg-slate-200 border-slate-300'
                  }`}>
                    {report.summary.critical > 0 && (
                      <div style={{ width: `${(report.summary.critical / allFindings.length) * 100}%` }} className="bg-rose-500 h-full" title="Critical" />
                    )}
                    {report.summary.high > 0 && (
                      <div style={{ width: `${(report.summary.high / allFindings.length) * 100}%` }} className="bg-orange-500 h-full" title="High" />
                    )}
                    {report.summary.medium > 0 && (
                      <div style={{ width: `${(report.summary.medium / allFindings.length) * 100}%` }} className="bg-amber-500 h-full" title="Medium" />
                    )}
                    {report.summary.low > 0 && (
                      <div style={{ width: `${(report.summary.low / allFindings.length) * 100}%` }} className="bg-cyan-500 h-full" title="Low" />
                    )}
                  </div>
                </div>
              )}

              {/* Filter Bar */}
              <div className={`border rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 backdrop-blur shadow-lg ${
                isDark ? 'bg-slate-900/60 border-indigo-500/20' : 'bg-white border-slate-200'
              }`}>
                
                <div className={`flex items-center gap-1.5 p-1 rounded-xl border text-xs w-full md:w-auto font-mono ${
                  isDark ? 'bg-slate-950 border-indigo-500/20' : 'bg-slate-100 border-slate-200'
                }`}>
                  <button
                    onClick={() => setSelectedCategory('ALL')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                      selectedCategory === 'ALL' 
                        ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-sm' 
                        : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    ALL ({allFindings.length})
                  </button>
                  <button
                    onClick={() => setSelectedCategory('CODE')}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                      selectedCategory === 'CODE' 
                        ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-sm' 
                        : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" /> CODE RULES
                  </button>
                  <button
                    onClick={() => setSelectedCategory('DEPENDENCY')}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                      selectedCategory === 'DEPENDENCY' 
                        ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-sm' 
                        : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5" /> PACKAGES
                  </button>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  <select
                    value={selectedSeverity}
                    onChange={(e) => setSelectedSeverity(e.target.value)}
                    className={`border text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono font-medium ${
                      isDark ? 'bg-slate-950 border-indigo-500/30 text-cyan-300' : 'bg-slate-50 border-slate-300 text-slate-800'
                    }`}
                  >
                    <option value="ALL">ALL SEVERITIES</option>
                    <option value="CRITICAL">CRITICAL ONLY</option>
                    <option value="HIGH">HIGH ONLY</option>
                    <option value="MEDIUM">MEDIUM ONLY</option>
                    <option value="LOW">LOW ONLY</option>
                  </select>

                  <div className="relative flex-1 md:w-64">
                    <Search className="w-4 h-4 absolute left-3.5 top-3 text-cyan-400/60" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter file, rule, or CVE..."
                      className={`w-full pl-9 pr-3 py-2.5 border rounded-xl text-xs placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono font-medium ${
                        isDark ? 'bg-slate-950 border-indigo-500/30 text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-800'
                      }`}
                    />
                  </div>
                </div>

              </div>

              {/* Findings Card List */}
              <div className="space-y-4">
                {filteredFindings.length === 0 ? (
                  <div className={`border rounded-3xl p-12 text-center space-y-3 backdrop-blur ${
                    isDark ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  }`}>
                    <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                    <h3 className="text-lg font-bold font-mono">ALL RADAR SIGNATURES CLEAN</h3>
                    <p className="text-xs opacity-80 max-w-md mx-auto">
                      No security anomalies matched your current radar filter criteria.
                    </p>
                  </div>
                ) : (
                  filteredFindings.map((finding, idx) => (
                    <div
                      key={idx}
                      className={`group border rounded-2xl p-5 sm:p-6 space-y-4 transition-all backdrop-blur shadow-xl ${
                        isDark 
                          ? 'bg-slate-900/60 border-indigo-500/20 hover:border-cyan-400/50 hover:shadow-cyan-500/5' 
                          : 'bg-white border-slate-200 hover:border-cyan-500 hover:shadow-slate-200/80'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black tracking-wide border uppercase font-mono ${getSeverityBadge(finding.severity)}`}>
                            {finding.severity}
                          </span>
                          <span className={`text-[11px] font-mono px-2.5 py-0.5 rounded-md border ${
                            isDark ? 'bg-slate-950 text-cyan-300 border-cyan-500/20' : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}>
                            {finding.tool}
                          </span>
                          <h4 className={`text-sm font-bold font-mono transition-colors ${
                            isDark ? 'text-white group-hover:text-cyan-300' : 'text-slate-900 group-hover:text-cyan-700'
                          }`}>
                            {finding.title}
                          </h4>
                        </div>

                        <div className={`text-xs font-mono px-3 py-1 rounded-lg border flex items-center gap-1.5 shadow-inner ${
                          isDark ? 'bg-slate-950 text-slate-300 border-indigo-500/20' : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          <FileCode2 className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{finding.file}</span>
                          {finding.line && <span className="text-cyan-400 font-bold">:L{finding.line}</span>}
                        </div>
                      </div>

                      <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                        {finding.description}
                      </p>

                      {/* Actionable Fix Box */}
                      <div className={`border rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-inner ${
                        isDark ? 'bg-indigo-950/40 border-cyan-500/30' : 'bg-cyan-50/70 border-cyan-200'
                      }`}>
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-black text-cyan-400 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                            <Sparkles className="w-3.5 h-3.5" /> REMEDIATION_COMMAND
                          </span>
                          <div className={`text-xs font-mono font-medium ${isDark ? 'text-cyan-200' : 'text-cyan-950'}`}>
                            {finding.recommendation}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => copyToClipboard(finding.recommendation, idx)}
                          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-indigo-600 hover:opacity-95 text-white text-xs font-bold font-mono flex items-center gap-1.5 transition-all shrink-0 shadow-sm"
                        >
                          {copiedIndex === idx ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>COPIED</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>COPY FIX</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

            </section>
          )}

        </main>
      </div>
    </div>
  );
}
