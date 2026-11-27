# 🛡️ ShieldScan - Unified Next.js Code Security Auditor

A modern full-stack Next.js application that audits repositories for code flaws (`semgrep`) and dependency vulnerabilities (`npm audit`), providing an interactive dashboard with instant, actionable fixes.

---

## ⚡ Tech Stack

* **Frontend:** Next.js (App Router), React, Tailwind CSS, Lucide Icons
* **Backend / API:** Next.js Route Handlers (`app/api/scan/route.js`)
* **Security Engines:**
  * **Semgrep:** Static code analysis for injection, insecure logic, and OWASP flaws.
  * **npm audit:** Software Composition Analysis (SCA) for vulnerable packages.
* **Deployment:** Docker (multi-stage image supporting Node + Git + Python + Semgrep).

---

## 🚀 Running Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🐳 Deploying Anywhere with Docker

Because this project uses both **Node.js** and **Semgrep (Python/CLI)**, it includes a multi-stage `Dockerfile` ready to deploy to any cloud platform (**Railway**, **Render**, **Fly.io**, or any VPS):

```bash
# Build the Docker container
docker build -t shieldscan .

# Run the container
docker run -p 3000:3000 shieldscan
```

---

## 📁 Project Structure

```text
├── app/
│   ├── api/scan/route.js    # Next.js API Route (Handles clone, audit & semgrep)
│   ├── globals.css          # Tailwind CSS styles
│   ├── layout.jsx           # Root Layout & Metadata
│   └── page.jsx             # React Interactive Dashboard UI
│
├── src/
│   ├── services/
│   │   ├── auditScanner.js  # Runs npm audit & extracts CVE details
│   │   ├── gitService.js    # Shallow git clone & auto-cleanup
│   │   └── semgrepScanner.js# Runs Semgrep static analysis
│   └── utils/
│       └── reportFormatter.js# Grades repository (A+, B, F) & formats output
│
├── Dockerfile               # Ready for 1-click cloud deployment
├── package.json             # Dependencies & scripts
└── tailwind.config.js       # Tailwind configuration
```
