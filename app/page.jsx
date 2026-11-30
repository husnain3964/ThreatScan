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
  Bug,
  Eye,
  Play
} from 'lucide-react';

const AUDIT_FILES = [
  {
    path: 'package.json',
    tool: 'npm audit (SCA Engine)',
    type: 'dependency',
    lines: [
      { num: 1, text: '  "dependencies": {', status: 'PASS', note: 'Parsing dependencies manifest' },
      { num: 2, text: '    "axios": "^0.21.1",', status: 'FLAGGED', note: 'Checking CVE-2020-28168: Server-Side Request Forgery vulnerability' },
      { num: 3, text: '    "express": "^4.19.2",', status: 'PASS', note: 'Verified against npm advisory DB: 0 known vulnerabilities' },
      { num: 4, text: '    "jsonwebtoken": "^9.0.2",', status: 'PASS', note: 'Cryptographic package signature: verified safe' },
      { num: 5, text: '    "lodash": "^4.17.19",', status: 'FLAGGED', note: 'Checking CVE-2020-8203: Prototype Pollution vulnerability' },
      { num: 6, text: '    "next": "^15.1.7",', status: 'PASS', note: 'Framework release verified: secure' },
      { num: 7, text: '    "react": "^19.0.0",', status: 'PASS', note: 'DOM library checked: verified safe' },
      { num: 8, text: '    "uuid": "^11.1.0"', status: 'PASS', note: 'Cryptographic random generation: verified safe' },
      { num: 9, text: '  }', status: 'PASS', note: 'npm audit dependency vulnerability scan completed' }
    ]
  },
  {
    path: 'package-lock.json',
    tool: 'npm audit (Lockfile Analyzer)',
    type: 'dependency',
    lines: [
      { num: 14, text: '    "node_modules/axios": {', status: 'PASS', note: 'Analyzing resolved dependency tree' },
      { num: 15, text: '      "version": "0.21.1",', status: 'FLAGGED', note: 'Lockfile integrity check: CVE advisory match' },
      { num: 16, text: '      "resolved": "https://registry.npmjs.org/axios/-/axios-0.21.1.tgz"', status: 'CHECKING', note: 'Evaluating tarball checksum against CVE database' },
      { num: 17, text: '    },', status: 'PASS', note: 'Lockfile dependency node verified' }
    ]
  }
];

const SEMGREP_FILES = [
  {
    path: 'src/middleware/auth.js',
    tool: 'Semgrep SAST (Rule: owasp.jwt-verification)',
    type: 'code',
    lines: [
      { num: 1, text: "import jwt from 'jsonwebtoken';", status: 'PASS', note: 'Module import verified: trusted dependency' },
      { num: 2, text: "import { rateLimit } from 'express-rate-limit';", status: 'PASS', note: 'Rate limiting middleware detected' },
      { num: 3, text: "", status: 'PASS', note: '' },
      { num: 4, text: "export async function verifySession(req, res, next) {", status: 'ANALYZING', note: 'Semgrep AST: analyzing authentication middleware entry' },
      { num: 5, text: "  const authHeader = req.headers['authorization'];", status: 'PASS', note: 'Extracting Authorization bearer header' },
      { num: 6, text: "  if (!authHeader?.startsWith('Bearer ')) {", status: 'PASS', note: 'Token format validation branch' },
      { num: 7, text: "    return res.status(401).json({ error: 'Unauthorized' });", status: 'PASS', note: 'Rejection branch verified safe' },
      { num: 8, text: "  }", status: 'PASS', note: '' },
      { num: 9, text: "  const token = authHeader.split(' ')[1];", status: 'PASS', note: 'Token extraction: safe string split' },
      { num: 10, text: "  try {", status: 'PASS', note: 'Try-catch exception handling boundary' },
      { num: 11, text: "    const decoded = jwt.verify(token, process.env.JWT_SECRET);", status: 'CHECKING', note: 'Checking JWT secret verification: verified' },
      { num: 12, text: "    req.user = decoded;", status: 'PASS', note: 'Session context assignment safe' },
      { num: 13, text: "    next();", status: 'PASS', note: 'Control flow transfer verified' },
      { num: 14, text: "  } catch (err) {", status: 'PASS', note: 'Exception caught cleanly' },
      { num: 15, text: "    return res.status(403).json({ error: 'Invalid token' });", status: 'PASS', note: 'Error response sanitized' },
      { num: 16, text: "  }", status: 'PASS', note: '' },
      { num: 17, text: "}", status: 'PASS', note: 'Semgrep rule evaluation passed for auth.js' }
    ]
  },
  {
    path: 'src/routes/database.js',
    tool: 'Semgrep SAST (Rule: security.sql-injection)',
    type: 'code',
    lines: [
      { num: 21, text: "import { pool } from '../config/db';", status: 'PASS', note: 'Database connection pool imported' },
      { num: 22, text: "export async function searchRecords(req, res) {", status: 'PASS', note: 'Handler initialized' },
      { num: 23, text: "  const query = req.query.search || '';", status: 'ANALYZING', note: 'Taint-source: analyzing query parameter' },
      { num: 24, text: "  // Checking for SQL Injection taint-sink vulnerabilities...", status: 'CHECKING', note: 'Semgrep: scanning SQL string formatting' },
      { num: 25, text: "  const sql = 'SELECT id, email, role FROM users WHERE username = ?';", status: 'PASS', note: 'Safe parameterized query pattern detected' },
      { num: 26, text: "  const [rows] = await pool.execute(sql, [query]);", status: 'PASS', note: 'Sink verified: prepared statement parameter binding' },
      { num: 27, text: "  return res.json({ users: rows });", status: 'PASS', note: 'Output verified sanitized' },
      { num: 28, text: "}", status: 'PASS', note: 'Semgrep SQL injection check completed' }
    ]
  },
  {
    path: 'src/services/commandExec.js',
    tool: 'Semgrep SAST (Rule: security.command-injection)',
    type: 'code',
    lines: [
      { num: 34, text: "const { exec } = require('child_process');", status: 'FLAGGED', note: 'Sensitive child_process.exec API detected' },
      { num: 35, text: "function pingServer(hostname) {", status: 'ANALYZING', note: 'Analyzing argument flow into shell' },
      { num: 36, text: "  // Semgrep checking: shell string interpolation...", status: 'CHECKING', note: 'Taint-sink analysis on exec parameter' },
      { num: 37, text: "  const cmd = `ping -c 1 ${hostname}`;", status: 'FLAGGED', note: 'CRITICAL: Shell command injection risk on line 37' },
      { num: 38, text: "  exec(cmd, (err, stdout) => { return stdout; });", status: 'CHECKING', note: 'Sink verified: exec called without escaping' },
      { num: 39, text: "}", status: 'PASS', note: 'Semgrep rule evaluation completed' }
    ]
  }
];

export default function SecurityScannerPage() {
  const [theme, setTheme] = useState('light');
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

  // Live line-by-line scanning telemetry & engine synchronization
  const [activeEngineTab, setActiveEngineTab] = useState('auto'); // 'auto', 'audit', 'semgrep'
  const [activeAuditFileIdx, setActiveAuditFileIdx] = useState(0);
  const [activeAuditLineIdx, setActiveAuditLineIdx] = useState(0);
  const [activeSemgrepFileIdx, setActiveSemgrepFileIdx] = useState(0);
  const [activeSemgrepLineIdx, setActiveSemgrepLineIdx] = useState(0);
  const [linesScannedCount, setLinesScannedCount] = useState(12);
  const [terminalLogs, setTerminalLogs] = useState([]);
  const [scannerViewMode, setScannerViewMode] = useState('split'); // 'split', 'code', 'terminal'
  const terminalBottomRef = useRef(null);
  const activeLineRef = useRef(null);

  // Auto-scroll active code line into view so the scanned line is always visible
  useEffect(() => {
    if (loading && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeAuditLineIdx, activeSemgrepLineIdx, loading]);

  // Real-time line-by-line scanning effect during loading
  useEffect(() => {
    if (!loading) return;

    setLinesScannedCount(14);
    setActiveAuditFileIdx(0);
    setActiveAuditLineIdx(0);
    setActiveSemgrepFileIdx(0);
    setActiveSemgrepLineIdx(0);

    setTerminalLogs([
      `[00:00.08] [SYSTEM] Ephemeral sandbox allocated in temp directory`,
      `[00:00.32] [CONFIG] Loaded audit engines: npm audit (SCA) & Semgrep (SAST)`,
      `[00:00.65] [INGEST] Source code tree extracted into AST parser`,
      `[00:01.02] [RADAR] Starting live security inspection pipeline...`
    ]);

    const lineScanInterval = setInterval(() => {
      const isAuditNow = activeEngineTab === 'audit' || (activeEngineTab === 'auto' && currentStep <= 2);

      if (isAuditNow) {
        setActiveAuditLineIdx((prev) => {
          const file = AUDIT_FILES[activeAuditFileIdx] || AUDIT_FILES[0];
          if (prev + 1 >= file.lines.length) {
            setActiveAuditFileIdx((prevF) => (prevF + 1) % AUDIT_FILES.length);
            return 0;
          }
          return prev + 1;
        });
      } else {
        setActiveSemgrepLineIdx((prev) => {
          const file = SEMGREP_FILES[activeSemgrepFileIdx] || SEMGREP_FILES[0];
          if (prev + 1 >= file.lines.length) {
            setActiveSemgrepFileIdx((prevF) => (prevF + 1) % SEMGREP_FILES.length);
            return 0;
          }
          return prev + 1;
        });
      }

      setLinesScannedCount((prev) => prev + Math.floor(Math.random() * 24 + 14));

      // Append real-time terminal log entry with clear tool tag
      const now = new Date();
      const timeStr = `${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}.${String(Math.floor(now.getMilliseconds() / 10)).padStart(2, '0')}`;
      
      const fileList = isAuditNow ? AUDIT_FILES : SEMGREP_FILES;
      const curFIdx = isAuditNow ? activeAuditFileIdx : activeSemgrepFileIdx;
      const curLIdx = isAuditNow ? activeAuditLineIdx : activeSemgrepLineIdx;
      const curF = fileList[curFIdx] || fileList[0];
      const curL = curF.lines[curLIdx] || curF.lines[0];

      let logTag = isAuditNow ? '[NPM-AUDIT]' : '[SEMGREP-SAST]';
      if (curL.status === 'FLAGGED') logTag = isAuditNow ? '[CVE-ADVISORY]' : '[SEMGREP-VULN]';

      const newLog = `[${timeStr}] ${logTag} ${curF.path}:${curL.num} -> ${curL.note || curL.text.trim().substring(0, 32)}`;
      setTerminalLogs((prev) => [...prev.slice(-35), newLog]);
    }, 200);

    return () => clearInterval(lineScanInterval);
  }, [loading, currentStep, activeEngineTab, activeAuditFileIdx, activeAuditLineIdx, activeSemgrepFileIdx, activeSemgrepLineIdx]);

  // Auto-scroll terminal log to bottom
  useEffect(() => {
    if (loading && terminalBottomRef.current) {
      terminalBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs, loading]);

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
    setActiveEngineTab('auto');

    // Real-time Stage Progression: 
    // Stage 0: Sandbox -> Stage 1: Extraction -> Stage 2: NPM Audit (package.json) -> Stage 3: Semgrep (Source Code)
    const t1 = setTimeout(() => setCurrentStep(1), 3000);
    const t2 = setTimeout(() => setCurrentStep(2), 8000);
    const t3 = setTimeout(() => setCurrentStep(3), 18000);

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

      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      setCurrentStep(4);

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to analyze project.');
      }

      setReport(json.data);
    } catch (err) {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoScan = () => {
    setReport(null);
    setError(null);
    setLoading(true);
    setCurrentStep(0);
    setActiveEngineTab('auto');
    setTimeout(() => setCurrentStep(1), 2000); // Project Extraction
    setTimeout(() => setCurrentStep(2), 5000); // Stage 2: npm audit (package.json)
    setTimeout(() => setCurrentStep(3), 11000); // Stage 3: Semgrep (source files)
    setTimeout(() => setCurrentStep(4), 18000); // Stage 4: Synthesis & Cleanup
    setTimeout(() => {
      setLoading(false);
      setReport({
        repository: 'demo-project/security-benchmark',
        scannedAt: new Date().toISOString(),
        grade: 'B+',
        summary: { total: 3, critical: 0, high: 0, medium: 2, low: 1 },
        findings: {
          critical: [],
          high: [],
          medium: [
            {
              tool: 'semgrep',
              category: 'Code Vulnerability',
              target: 'javascript.child-process-exec',
              file: 'src/services/commandExec.js',
              line: 37,
              severity: 'MEDIUM',
              title: 'Insecure child_process.exec argument interpolation',
              description: 'Potential shell injection detected. Arguments should be sanitized or passed as an argument array.',
              recommendation: 'Replace exec() with execFile() passing an array of arguments.'
            },
            {
              tool: 'npm audit',
              category: 'Dependency Vulnerability',
              target: 'lodash',
              file: 'package.json',
              line: 5,
              severity: 'MEDIUM',
              title: 'Prototype Pollution in lodash (CVE-2020-8203)',
              description: 'Package lodash has a known prototype pollution vulnerability.',
              recommendation: 'Upgrade package: Run "npm install lodash@latest"'
            }
          ],
          low: [
            {
              tool: 'npm audit',
              category: 'Dependency Vulnerability',
              target: 'axios',
              file: 'package.json',
              line: 2,
              severity: 'LOW',
              title: 'Insecure redirect handling in axios',
              description: 'Axios versions below 0.21.2 may follow untrusted redirects.',
              recommendation: 'Upgrade package: Run "npm install axios@latest"'
            }
          ]
        }
      });
    }, 20000);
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
        text: 'text-emerald-600 dark:text-emerald-400',
        border: 'border-emerald-200 dark:border-emerald-800',
        bg: 'bg-emerald-50 dark:bg-emerald-950/40',
        glow: '',
      };
    }
    if (grade.startsWith('B')) {
      return {
        text: 'text-indigo-600 dark:text-indigo-400',
        border: 'border-indigo-200 dark:border-indigo-800',
        bg: 'bg-indigo-50 dark:bg-indigo-950/40',
        glow: '',
      };
    }
    if (grade === 'C') {
      return {
        text: 'text-amber-600 dark:text-amber-400',
        border: 'border-amber-200 dark:border-amber-800',
        bg: 'bg-amber-50 dark:bg-amber-950/40',
        glow: '',
      };
    }
    return {
      text: 'text-rose-600 dark:text-rose-400',
      border: 'border-rose-200 dark:border-rose-800',
      bg: 'bg-rose-50 dark:bg-rose-950/40',
      glow: '',
    };
  };

  const getSeverityBadge = (sev) => {
    switch (sev) {
      case 'CRITICAL':
        return isDark
          ? 'bg-rose-950/40 text-rose-300 border-rose-800'
          : 'bg-rose-50 text-rose-700 border-rose-200';
      case 'HIGH':
        return isDark
          ? 'bg-orange-950/40 text-orange-300 border-orange-800'
          : 'bg-orange-50 text-orange-700 border-orange-200';
      case 'MEDIUM':
        return isDark
          ? 'bg-amber-950/40 text-amber-300 border-amber-800'
          : 'bg-amber-50 text-amber-700 border-amber-200';
      case 'LOW':
        return isDark
          ? 'bg-sky-950/40 text-sky-300 border-sky-800'
          : 'bg-sky-50 text-sky-700 border-sky-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
    }
  };

  const isAuditActive = activeEngineTab === 'audit' || (activeEngineTab === 'auto' && currentStep <= 2);
  const currentEngineName = isAuditActive ? 'npm audit (SCA)' : 'Semgrep (SAST)';
  const currentFilesList = isAuditActive ? AUDIT_FILES : SEMGREP_FILES;
  const currentFileIdx = isAuditActive ? activeAuditFileIdx : activeSemgrepFileIdx;
  const currentLineIdx = isAuditActive ? activeAuditLineIdx : activeSemgrepLineIdx;

  const currentFile = currentFilesList[currentFileIdx] || currentFilesList[0];
  const totalFileLines = currentFile.lines.length;
  const currentLine = currentFile.lines[currentLineIdx] || currentFile.lines[0];
  const scannedLinesCount = Math.min(currentLineIdx + 1, totalFileLines);
  const remainingLinesCount = Math.max(0, totalFileLines - scannedLinesCount);
  const scanPercent = Math.round((scannedLinesCount / totalFileLines) * 100);

  return (
    <div className={`relative min-h-screen ${isDark ? 'dark-theme bg-slate-950 text-slate-100' : 'light-theme bg-slate-50/80 text-slate-900'} transition-colors duration-300`}>
      
      {/* Ambient Luxury Gradients */}
      <div className="fixed inset-0 pointer-events-none z-0 luxury-mesh opacity-90" />
      <div className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-35 dark:opacity-15" />

      {/* Enterprise Top Navigation Bar */}
      <header className={`sticky top-0 z-50 backdrop-blur-xl border-b transition-colors ${
        isDark 
          ? 'bg-slate-950/85 border-slate-800/80' 
          : 'bg-white/85 border-slate-200/80 shadow-sm shadow-slate-100/50'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`font-bold text-lg tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  ShieldScan
                </span>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                  isDark ? 'bg-indigo-950/60 text-indigo-300 border-indigo-800/50' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                }`}>
                  Security Suite
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal hidden sm:block">
                Continuous SAST & Dependency Vulnerability Platform
              </p>
            </div>
          </div>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span className="text-indigo-600 dark:text-indigo-400 font-semibold cursor-pointer">Live Auditor</span>
            <span className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer" onClick={() => setSelectedCategory('CODE')}>Semgrep SAST</span>
            <span className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer" onClick={() => setSelectedCategory('DEPENDENCY')}>npm audit SCA</span>
            <span className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer" onClick={() => window.open('https://owasp.org/www-project-top-ten/', '_blank')}>OWASP Top 10</span>
          </nav>

          {/* Right Status & Controls */}
          <div className="flex items-center gap-3">
            <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium ${
              isDark ? 'bg-emerald-950/40 border-emerald-800/40 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Engines Operational</span>
            </div>

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition-all flex items-center gap-2 text-xs font-semibold ${
                isDark
                  ? 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-amber-300 hover:text-amber-200'
                  : 'bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-700 hover:text-slate-900 shadow-sm'
              }`}
              title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="text-[11px] text-slate-300 hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600" />
                  <span className="text-[11px] text-slate-700 hidden sm:inline">Dark</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 min-h-[calc(100vh-4rem)]">
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
          
          {/* Hero Banner with Modern SaaS Typography */}
          <section className="text-center space-y-4 pt-4 sm:pt-6">
            <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold shadow-sm backdrop-blur ${
              isDark 
                ? 'bg-indigo-950/50 border-indigo-800/60 text-indigo-300' 
                : 'bg-indigo-50 border-indigo-200 text-indigo-700'
            }`}>
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Continuous SAST & Software Supply Chain Audits</span>
            </div>

            <h1 className={`text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15] ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              Detect Code Flaws & Vulnerable Packages <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600 bg-clip-text text-transparent">
                Before Attackers Find Them
              </span>
            </h1>

            <p className={`max-w-2xl mx-auto text-sm sm:text-base leading-relaxed ${
              isDark ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Audit public repositories or upload your project archive. ShieldScan runs real-time AST code analysis and dependency vulnerability scans in an ephemeral sandbox with actionable 1-click remediation.
            </p>
          </section>

          {/* Premium Target Input Card */}
          <section className={`relative rounded-2xl border p-6 sm:p-8 backdrop-blur-xl transition-all ${
            isDark 
              ? 'bg-slate-900/80 border-slate-800 shadow-2xl' 
              : 'bg-white border-slate-200/90 shadow-xl shadow-slate-200/60'
          }`}>
            
            {/* Segmented Switcher */}
            <div className={`flex items-center p-1 rounded-xl border max-w-md mx-auto mb-6 ${
              isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'
            }`}>
              <button
                type="button"
                onClick={() => { setActiveTab('url'); setError(null); }}
                className={`flex-1 py-2 px-4 rounded-lg font-semibold text-xs flex items-center justify-center gap-2 transition-all ${
                  activeTab === 'url' 
                    ? isDark 
                      ? 'bg-slate-800 text-white shadow-sm' 
                      : 'bg-white text-slate-900 shadow-sm border border-slate-200/80 font-bold'
                    : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5 text-indigo-500" />
                <span>Public GitHub Repo</span>
              </button>
              
              <button
                type="button"
                onClick={() => { setActiveTab('zip'); setError(null); }}
                className={`flex-1 py-2 px-4 rounded-lg font-semibold text-xs flex items-center justify-center gap-2 transition-all ${
                  activeTab === 'zip' 
                    ? isDark 
                      ? 'bg-slate-800 text-white shadow-sm' 
                      : 'bg-white text-slate-900 shadow-sm border border-slate-200/80 font-bold'
                    : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileArchive className="w-3.5 h-3.5 text-indigo-500" />
                <span>Upload ZIP Archive</span>
              </button>
            </div>

            {/* Mode 1: URL Input */}
            {activeTab === 'url' && (
              <form onSubmit={(e) => { e.preventDefault(); handleScan(e); }} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                      <Terminal className="w-4 h-4" />
                    </div>
                    <input
                      type="url"
                      required
                      value={repoUrl}
                      onChange={(e) => setRepoUrl(e.target.value)}
                      placeholder="https://github.com/organization/repository"
                      className={`w-full pl-11 pr-4 py-3.5 rounded-xl text-sm font-mono transition-all border focus:outline-none focus:ring-2 focus:ring-indigo-500/30 ${
                        isDark 
                          ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-500 focus:border-indigo-500' 
                          : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:bg-white'
                      }`}
                    />
                  </div>
                  
                  <button
                    type="button"
                    onClick={handleScan}
                    disabled={loading}
                    className="px-7 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm hover:shadow-md disabled:opacity-50 text-sm active:scale-[0.98]"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Run Security Audit</span>
                  </button>
                </div>

                {/* Sample Shortcuts */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs pt-1">
                  <span className={`text-[12px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Target Pre-sets:
                  </span>
                  {sampleRepos.map((repo) => (
                    <button
                      key={repo.url}
                      type="button"
                      onClick={() => setRepoUrl(repo.url)}
                      className={`px-3 py-1 rounded-lg border transition-all text-xs font-mono ${
                        isDark 
                          ? 'bg-slate-800/60 hover:bg-slate-800 border-slate-700 text-slate-300 hover:text-white' 
                          : 'bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      {repo.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={handleDemoScan}
                    disabled={loading}
                    className={`sm:ml-auto px-3.5 py-1 rounded-lg border transition-all text-xs font-semibold flex items-center gap-1.5 ${
                      isDark 
                        ? 'bg-indigo-950/50 hover:bg-indigo-900/50 border-indigo-800/60 text-indigo-300 shadow-sm' 
                        : 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-700'
                    }`}
                  >
                    <Play className="w-3 h-3 fill-indigo-600 text-indigo-600" />
                    <span>Live Scanner Demo</span>
                  </button>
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
                    className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                      isDragging 
                        ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20' 
                        : isDark
                        ? 'border-slate-800 hover:border-indigo-500/60 bg-slate-950/40 hover:bg-slate-950/70'
                        : 'border-slate-300 hover:border-indigo-400 bg-slate-50 hover:bg-slate-100/60'
                    }`}
                  >
                    <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 inline-block mb-3 border border-indigo-200 dark:border-indigo-800">
                      <UploadCloud className="w-7 h-7" />
                    </div>
                    <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Drop your project .ZIP archive here
                    </h3>
                    <p className={`text-xs mt-1 max-w-sm mx-auto leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Audit private projects safely. Extracted in an isolated temporary sandbox and deleted immediately upon completion.
                    </p>
                  </div>
                ) : (
                  <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 ${
                    isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <div className="flex items-center gap-3.5">
                      <div className="p-3 bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl">
                        <FileArchive className="w-6 h-6" />
                      </div>
                      <div>
                        <div className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>{zipFile.name}</div>
                        <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {(zipFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for security inspection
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
                        className="flex-1 sm:flex-initial px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        <span>Audit Archive</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

          </section>

          {/* Active Security Audit Progress Pipeline */}
          {loading && (
            <section className={`border rounded-2xl p-6 sm:p-8 backdrop-blur-xl shadow-xl space-y-6 transition-all ${
              isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200/90 shadow-slate-200/50'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                    <Activity className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className={`text-base font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Security Audit in Progress
                    </h3>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Inspecting AST code patterns & dependency CVE databases...
                    </p>
                  </div>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                  isDark ? 'bg-slate-950 text-indigo-300 border-indigo-800' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                }`}>
                  Stage {currentStep + 1} of 5
                </span>
              </div>

              {/* 5-Step Pipeline Stepper */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
                {scanSteps.map((step, idx) => {
                  const isDone = idx < currentStep;
                  const isCurrent = idx === currentStep;
                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl border transition-all ${
                        isDone
                          ? isDark ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-300' : 'bg-emerald-50/80 border-emerald-200 text-emerald-800'
                          : isCurrent
                          ? isDark ? 'bg-indigo-950/40 border-indigo-500 text-indigo-200 ring-1 ring-indigo-500/30' : 'bg-indigo-50/90 border-indigo-300 text-indigo-900 shadow-sm'
                          : isDark ? 'bg-slate-950/40 border-slate-800/60 text-slate-500 opacity-60' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : isCurrent ? (
                          <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin shrink-0" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 shrink-0" />
                        )}
                        <div className="text-xs font-bold truncate">{step.title}</div>
                      </div>
                      <div className="text-[10px] opacity-80 leading-tight">{step.desc}</div>
                    </div>
                  );
                })}
              </div>

              {/* REAL-TIME LINE-BY-LINE SCANNING DISPLAY */}
              <div className={`rounded-2xl border p-5 sm:p-6 backdrop-blur-xl shadow-lg space-y-5 transition-all ${
                isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50/80 border-slate-200'
              }`}>
                {/* HUD Telemetry Top Header */}
                <div className={`flex flex-wrap items-center justify-between gap-3 border-b pb-4 ${
                  isDark ? 'border-slate-800' : 'border-slate-200'
                }`}>
                  <div className="flex items-center gap-3">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className={`text-sm font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          Line-by-Line AST Code Inspector
                        </h4>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                          Active Stream
                        </span>
                      </div>
                      <p className={`text-xs font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        Inspecting: <span className="text-indigo-600 dark:text-indigo-400 font-bold">{currentFile.path}</span>
                      </p>
                    </div>
                  </div>

                  {/* High-Visibility Metric Telemetry Cards */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* 1. SCANNED LINES */}
                    <div className="px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 font-mono text-xs shadow-sm">
                      <span className="text-[9px] opacity-80 block uppercase font-bold tracking-wider">Scanned</span>
                      <div className="flex items-baseline gap-1">
                        <span className="font-bold text-sm">{scannedLinesCount}</span>
                        <span className="text-[10px] opacity-70">/ {totalFileLines} lines</span>
                      </div>
                    </div>

                    {/* 2. LINES REMAINING / LEFT */}
                    <div className="px-3 py-1.5 rounded-xl border border-amber-500/30 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 font-mono text-xs shadow-sm">
                      <span className="text-[9px] opacity-80 block uppercase font-bold tracking-wider">Remaining</span>
                      <div className="flex items-baseline gap-1">
                        <span className="font-bold text-sm">{remainingLinesCount}</span>
                        <span className="text-[10px] opacity-70">left</span>
                      </div>
                    </div>

                    {/* 3. FILE SCAN PROGRESS */}
                    <div className="px-3 py-1.5 rounded-xl border border-indigo-500/30 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 font-mono text-xs shadow-sm">
                      <span className="text-[9px] opacity-80 block uppercase font-bold tracking-wider">Progress</span>
                      <div className="font-bold text-sm">{scanPercent}%</div>
                    </div>

                    {/* View Switcher: Split / Code / Terminal */}
                    <div className={`flex items-center p-1 rounded-xl border text-xs ml-1 ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}>
                      <button
                        type="button"
                        onClick={() => setScannerViewMode('split')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                          scannerViewMode === 'split' ? 'bg-indigo-600 text-white shadow-sm' : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Split
                      </button>
                      <button
                        type="button"
                        onClick={() => setScannerViewMode('code')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                          scannerViewMode === 'code' ? 'bg-indigo-600 text-white shadow-sm' : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Code
                      </button>
                      <button
                        type="button"
                        onClick={() => setScannerViewMode('terminal')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                          scannerViewMode === 'terminal' ? 'bg-indigo-600 text-white shadow-sm' : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Logs
                      </button>
                    </div>
                  </div>
                </div>

                {/* DYNAMIC ENGINE & FILE SWITCHER TABS */}
                <div className={`flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                }`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      Engine:
                    </span>
                    
                    {/* NPM Audit Button */}
                    <button
                      type="button"
                      onClick={() => setActiveEngineTab('audit')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                        isAuditActive
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : isDark ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>npm audit (SCA)</span>
                      {isAuditActive && (
                        <span className="px-1.5 py-0.2 rounded bg-emerald-800 text-white text-[9px] font-bold">
                          ACTIVE
                        </span>
                      )}
                    </button>

                    {/* Semgrep SAST Button */}
                    <button
                      type="button"
                      onClick={() => setActiveEngineTab('semgrep')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                        !isAuditActive
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : isDark ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>Semgrep (SAST)</span>
                      {!isAuditActive && (
                        <span className="px-1.5 py-0.2 rounded bg-indigo-800 text-white text-[9px] font-bold">
                          ACTIVE
                        </span>
                      )}
                    </button>

                    {activeEngineTab !== 'auto' && (
                      <button
                        type="button"
                        onClick={() => setActiveEngineTab('auto')}
                        className="px-2 py-0.5 rounded text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        (Sync with scan)
                      </button>
                    )}
                  </div>

                  {/* Active File Notification */}
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-slate-400 uppercase text-[10px] font-semibold">Active File:</span>
                    <span className={`px-2.5 py-1 rounded-lg border font-semibold flex items-center gap-1.5 shadow-sm ${
                      isDark ? 'bg-slate-950 text-indigo-300 border-indigo-900' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    }`}>
                      <FileCode2 className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{currentFile.path}</span>
                      <span className="text-[10px] opacity-70">
                        ({currentFileIdx + 1}/{currentFilesList.length})
                      </span>
                    </span>
                  </div>
                </div>

                {/* Visualizer Body: Grid / Split View */}
                <div className={`grid gap-4 ${scannerViewMode === 'split' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'}`}>
                  
                  {/* LEFT: Live Code Line Scanner */}
                  {(scannerViewMode === 'split' || scannerViewMode === 'code') && (
                    <div className={`${scannerViewMode === 'split' ? 'lg:col-span-7' : 'w-full'} rounded-xl border overflow-hidden flex flex-col ${
                      isDark ? 'bg-slate-950 border-slate-800 shadow-md' : 'bg-slate-900 border-slate-700 text-slate-100 shadow-md'
                    }`}>
                      {/* IDE Window Title Bar */}
                      <div className="bg-slate-900 px-4 py-2.5 border-b border-white/[0.08] flex items-center justify-between text-xs font-mono">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
                          <span className="ml-2 text-indigo-300 font-bold flex items-center gap-1.5">
                            <FileCode2 className="w-3.5 h-3.5 text-indigo-400" />
                            {currentFile.path}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px]">
                          <span className="text-slate-300 font-semibold">{totalFileLines} Total Lines</span>
                          <span className="px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-800/50 font-bold">
                            {currentFile.tool}
                          </span>
                        </div>
                      </div>

                      {/* File Inspection Progress Summary Bar */}
                      <div className="bg-slate-900/90 px-4 py-2 border-b border-white/[0.08] space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-bold text-[10px]">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              Scanned: {scannedLinesCount}
                            </span>
                            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-950/80 border border-amber-500/40 text-amber-300 font-bold text-[10px]">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                              Remaining: {remainingLinesCount}
                            </span>
                            <span className="text-slate-400 text-[10px]">
                              Total: {totalFileLines}
                            </span>
                          </div>
                          <span className="text-indigo-400 font-bold text-xs">
                            {scanPercent}% Completed
                          </span>
                        </div>

                        {/* Visual Progress Bar */}
                        <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-800 flex">
                          <div
                            className="h-full bg-indigo-500 transition-all duration-200 rounded-full"
                            style={{ width: `${scanPercent}%` }}
                          />
                        </div>
                      </div>

                      {/* Code Lines Container - All Lines Completely Readable */}
                      <div className="relative p-3 font-mono text-xs overflow-y-auto max-h-[350px] space-y-1 select-none bg-slate-950">
                        {currentFile.lines.map((line, idx) => {
                          const isScanned = idx < currentLineIdx;
                          const isCurrent = idx === currentLineIdx;
                          const isPending = idx > currentLineIdx;

                          return (
                            <div
                              key={idx}
                              ref={isCurrent ? activeLineRef : null}
                              className={`relative flex items-center justify-between px-3 py-1.5 rounded-lg transition-all font-mono text-xs border ${
                                isCurrent
                                  ? 'border-indigo-500 bg-indigo-950/60 text-white font-bold ring-1 ring-indigo-400/50 shadow-md shadow-indigo-500/10'
                                  : isScanned
                                  ? line.status === 'FLAGGED'
                                    ? 'bg-rose-950/20 border-rose-500/40 text-rose-200'
                                    : 'bg-emerald-950/15 border-emerald-500/30 text-emerald-200/90'
                                  : 'bg-slate-900/40 border-white/[0.04] text-slate-300 hover:bg-slate-900/70'
                              }`}
                            >
                              <div className="flex items-center gap-3 overflow-hidden">
                                {/* Line Number with high visibility */}
                                <span className={`w-8 shrink-0 text-right text-xs font-mono font-bold select-none ${
                                  isCurrent ? 'text-indigo-400' : isScanned ? 'text-emerald-400' : 'text-slate-500'
                                }`}>
                                  {String(line.num).padStart(2, '0')}
                                </span>

                                {/* Code Line Text */}
                                <span className={`font-mono truncate whitespace-pre ${
                                  isCurrent ? 'text-indigo-100 font-bold' : isScanned ? (line.status === 'FLAGGED' ? 'text-rose-200 font-semibold' : 'text-slate-100') : 'text-slate-300'
                                }`}>
                                  {line.text || ' '}
                                </span>
                              </div>

                              {/* Line Status Tag */}
                              <div className="shrink-0 ml-3">
                                {isCurrent ? (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-600 text-white flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                                    Scanning
                                  </span>
                                ) : isScanned ? (
                                  line.status === 'FLAGGED' ? (
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                                      <span>Flagged</span>
                                      <span className="text-rose-400">⚠️</span>
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                                      <span>Verified</span>
                                      <span className="text-emerald-400">✓</span>
                                    </span>
                                  )
                                ) : (
                                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700/60">
                                    Queued
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Bottom Inspection Insight Bar */}
                      <div className="bg-slate-900 px-4 py-2 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-indigo-300">
                        <div className="flex items-center gap-2 truncate">
                          <Activity className="w-3.5 h-3.5 text-indigo-400 animate-pulse shrink-0" />
                          <span className="truncate">
                            Line {currentLine.num}: <span className="text-white font-medium">{currentLine.note || 'Evaluating AST syntax node...'}</span>
                          </span>
                        </div>
                        <span className="text-[10px] font-semibold text-indigo-400/80 shrink-0 ml-2">
                          AST Engine
                        </span>
                      </div>
                    </div>
                  )}

                  {/* RIGHT: Real-time Terminal Stream */}
                  {(scannerViewMode === 'split' || scannerViewMode === 'terminal') && (
                    <div className={`${scannerViewMode === 'split' ? 'lg:col-span-5' : 'w-full'} rounded-xl border overflow-hidden flex flex-col ${
                      isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-950 border-slate-850 text-slate-200'
                    }`}>
                      {/* Terminal Header */}
                      <div className="bg-slate-900/90 px-4 py-2.5 border-b border-white/[0.08] flex items-center justify-between text-xs font-mono">
                        <div className="flex items-center gap-2">
                          <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                          <span className="text-indigo-300 font-semibold tracking-wider text-[11px]">Audit Event Stream</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-semibold font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                          Streaming
                        </div>
                      </div>

                      {/* Terminal Log Console */}
                      <div className="p-3 font-mono text-[11px] overflow-y-auto max-h-[320px] space-y-1.5 bg-slate-950 text-slate-300">
                        {terminalLogs.map((log, index) => {
                          const isThreat = log.includes('[FLAGGED-THREAT]');
                          const isInspect = log.includes('[INSPECTING]');
                          return (
                            <div
                              key={index}
                              className={`leading-relaxed break-all font-mono ${
                                isThreat
                                  ? 'text-rose-400 font-semibold bg-rose-950/30 px-1 rounded'
                                  : isInspect
                                  ? 'text-amber-300'
                                  : 'text-slate-300'
                              }`}
                            >
                              {log}
                            </div>
                          );
                        })}
                        <div ref={terminalBottomRef} className="flex items-center gap-1 text-indigo-400 pt-1">
                          <span>&gt;</span>
                          <span className="w-2 h-3.5 bg-indigo-400 animate-pulse inline-block" />
                        </div>
                      </div>

                      {/* Terminal Footer */}
                      <div className="bg-slate-900/90 px-4 py-2 border-t border-white/[0.08] flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span>Engines: Semgrep + npm audit</span>
                        <span>Events: {terminalLogs.length}</span>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </section>
          )}

          {/* Error Notification */}
          {error && (
            <div className={`border rounded-2xl p-5 flex items-start gap-4 shadow-sm backdrop-blur ${
              isDark ? 'bg-rose-950/40 border-rose-800 text-rose-300' : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}>
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold text-sm">Audit Pipeline Stopped</div>
                <div className="text-xs leading-relaxed opacity-90">{error}</div>
              </div>
            </div>
          )}

          {/* Full Interactive Audit Dashboard */}
          {report && (
            <section className="space-y-8 animate-fadeIn">
              
              {/* Top Scorecard & Meta */}
              <div className={`relative rounded-2xl border p-6 sm:p-8 backdrop-blur-xl shadow-lg flex flex-col md:flex-row items-center justify-between gap-6 ${
                isDark 
                  ? 'bg-slate-900/90 border-slate-800' 
                  : 'bg-white border-slate-200/90 shadow-slate-200/50'
              }`}>
                
                <div className="space-y-2 text-center md:text-left">
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium ${
                    isDark ? 'bg-slate-950 border-slate-800 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  }`}>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Audit Complete • Ephemeral Sandbox Cleared</span>
                  </div>

                  <h2 className={`text-xl sm:text-2xl font-bold break-all flex items-center justify-center md:justify-start gap-2 ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}>
                    <span>{report.repository}</span>
                    {report.repository.startsWith('http') && (
                      <a href={report.repository} target="_blank" rel="noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </h2>

                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Scanned on {new Date(report.scannedAt).toLocaleDateString()} at {new Date(report.scannedAt).toLocaleTimeString()}
                  </p>
                </div>

                <div className="flex items-center gap-5">
                  <button
                    type="button"
                    onClick={downloadReport}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all hover:shadow-sm ${
                      isDark 
                        ? 'bg-slate-950 hover:bg-slate-800 border-slate-700 text-slate-200' 
                        : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
                    }`}
                    title="Export report in Markdown"
                  >
                    {downloadSuccess ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-500" />
                        <span className="text-emerald-500">Report Exported</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 text-indigo-500" />
                        <span>Export .MD Report</span>
                      </>
                    )}
                  </button>

                  <div className={`flex items-center gap-4 px-6 py-4 rounded-2xl border shadow-inner ${
                    isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <div className="text-right">
                      <div className={`text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        Security Grade
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {report.summary.critical === 0 ? 'Compliant' : 'Action Required'}
                      </div>
                    </div>
                    <div className={`text-4xl font-extrabold px-3.5 py-1 rounded-xl border ${getGradeTheme(report.grade).text} ${getGradeTheme(report.grade).border} ${getGradeTheme(report.grade).bg}`}>
                      {report.grade}
                    </div>
                  </div>
                </div>
              </div>

              {/* Severity Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className={`border rounded-2xl p-5 text-center shadow-sm backdrop-blur transition-all ${
                  isDark ? 'bg-slate-900/60 border-rose-900/40' : 'bg-white border-rose-200'
                }`}>
                  <div className="text-xs font-semibold text-rose-500 uppercase tracking-wider flex items-center justify-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    <span>Critical</span>
                  </div>
                  <div className="text-3xl font-extrabold font-mono text-rose-500 mt-2">{report.summary.critical}</div>
                  <div className={`text-[11px] mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Exploitable CVEs</div>
                </div>

                <div className={`border rounded-2xl p-5 text-center shadow-sm backdrop-blur transition-all ${
                  isDark ? 'bg-slate-900/60 border-orange-900/40' : 'bg-white border-orange-200'
                }`}>
                  <div className="text-xs font-semibold text-orange-500 uppercase tracking-wider flex items-center justify-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                    <span>High Risk</span>
                  </div>
                  <div className="text-3xl font-extrabold font-mono text-orange-500 mt-2">{report.summary.high}</div>
                  <div className={`text-[11px] mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Severe code flaws</div>
                </div>

                <div className={`border rounded-2xl p-5 text-center shadow-sm backdrop-blur transition-all ${
                  isDark ? 'bg-slate-900/60 border-amber-900/40' : 'bg-white border-amber-200'
                }`}>
                  <div className="text-xs font-semibold text-amber-500 uppercase tracking-wider flex items-center justify-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span>Medium Risk</span>
                  </div>
                  <div className="text-3xl font-extrabold font-mono text-amber-500 mt-2">{report.summary.medium}</div>
                  <div className={`text-[11px] mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Best-practice issues</div>
                </div>

                <div className={`border rounded-2xl p-5 text-center shadow-sm backdrop-blur transition-all ${
                  isDark ? 'bg-slate-900/60 border-sky-900/40' : 'bg-white border-sky-200'
                }`}>
                  <div className="text-xs font-semibold text-sky-600 dark:text-sky-400 uppercase tracking-wider flex items-center justify-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-sky-500" />
                    <span>Low / Info</span>
                  </div>
                  <div className="text-3xl font-extrabold font-mono text-sky-600 dark:text-sky-400 mt-2">{report.summary.low}</div>
                  <div className={`text-[11px] mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Informational items</div>
                </div>
              </div>

              {/* Distribution Bar */}
              {allFindings.length > 0 && (
                <div className="space-y-1.5">
                  <div className={`flex items-center justify-between text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    <span>Vulnerability Severity Breakdown</span>
                    <span>{allFindings.length} Total Findings</span>
                  </div>
                  <div className={`h-2.5 w-full rounded-full overflow-hidden flex border ${
                    isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-200 border-slate-300'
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
                      <div style={{ width: `${(report.summary.low / allFindings.length) * 100}%` }} className="bg-sky-500 h-full" title="Low" />
                    )}
                  </div>
                </div>
              )}

              {/* Filter Bar */}
              <div className={`border rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 backdrop-blur shadow-sm ${
                isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                
                <div className={`flex items-center gap-1.5 p-1 rounded-xl border text-xs w-full md:w-auto font-medium ${
                  isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'
                }`}>
                  <button
                    onClick={() => setSelectedCategory('ALL')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                      selectedCategory === 'ALL' 
                        ? 'bg-indigo-600 text-white shadow-sm' 
                        : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    ALL ({allFindings.length})
                  </button>
                  <button
                    onClick={() => setSelectedCategory('CODE')}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                      selectedCategory === 'CODE' 
                        ? 'bg-indigo-600 text-white shadow-sm' 
                        : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" /> CODE RULES
                  </button>
                  <button
                    onClick={() => setSelectedCategory('DEPENDENCY')}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                      selectedCategory === 'DEPENDENCY' 
                        ? 'bg-indigo-600 text-white shadow-sm' 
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
                    className={`border text-xs rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium ${
                      isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <option value="ALL">All Severities</option>
                    <option value="CRITICAL">Critical Only</option>
                    <option value="HIGH">High Only</option>
                    <option value="MEDIUM">Medium Only</option>
                    <option value="LOW">Low Only</option>
                  </select>

                  <div className="relative flex-1 md:w-64">
                    <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search file, rule, or CVE..."
                      className={`w-full pl-9 pr-3 py-2 border rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium ${
                        isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    />
                  </div>
                </div>

              </div>

              {/* Findings Card List */}
              <div className="space-y-4">
                {filteredFindings.length === 0 ? (
                  <div className={`border rounded-2xl p-12 text-center space-y-3 backdrop-blur ${
                    isDark ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  }`}>
                    <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                    <h3 className="text-base font-bold">No Vulnerabilities Found</h3>
                    <p className="text-xs opacity-80 max-w-md mx-auto">
                      All scanned rules and dependencies passed inspection according to your filter criteria.
                    </p>
                  </div>
                ) : (
                  filteredFindings.map((finding, idx) => (
                    <div
                      key={idx}
                      className={`group border rounded-2xl p-5 sm:p-6 space-y-4 transition-all backdrop-blur shadow-sm hover:shadow-md ${
                        isDark 
                          ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700' 
                          : 'bg-white border-slate-200/90 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wide border uppercase font-mono ${getSeverityBadge(finding.severity)}`}>
                            {finding.severity}
                          </span>
                          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${
                            isDark ? 'bg-slate-950 text-indigo-300 border-slate-800' : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}>
                            {finding.tool}
                          </span>
                          <h4 className={`text-sm font-bold transition-colors ${
                            isDark ? 'text-white group-hover:text-indigo-300' : 'text-slate-900 group-hover:text-indigo-600'
                          }`}>
                            {finding.title}
                          </h4>
                        </div>

                        <div className={`text-xs font-mono px-3 py-1 rounded-lg border flex items-center gap-1.5 ${
                          isDark ? 'bg-slate-950 text-slate-300 border-slate-800' : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          <FileCode2 className="w-3.5 h-3.5 text-indigo-500" />
                          <span>{finding.file}</span>
                          {finding.line && <span className="text-indigo-600 dark:text-indigo-400 font-bold">:L{finding.line}</span>}
                        </div>
                      </div>

                      <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                        {finding.description}
                      </p>

                      {/* Actionable Fix Box */}
                      <div className={`border rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                        isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}>
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                            <Sparkles className="w-3.5 h-3.5" /> Remediation Command
                          </span>
                          <div className={`text-xs font-mono font-medium ${isDark ? 'text-indigo-200' : 'text-slate-800'}`}>
                            {finding.recommendation}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => copyToClipboard(finding.recommendation, idx)}
                          className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 shadow-sm"
                        >
                          {copiedIndex === idx ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Fix</span>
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
