const { exec } = require('child_process');
const util = require('util');
const fs = require('fs');
const path = require('path');
const execPromise = util.promisify(exec);

const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';

/**
 * Runs npm audit on the target project directory.
 */
async function runNpmAudit(repoPath) {
  const pkgPath = path.join(repoPath, 'package.json');
  const lockPath = path.join(repoPath, 'package-lock.json');

  // If no package.json exists, this is not a Node.js project
  if (!fs.existsSync(pkgPath)) {
    return [];
  }

  try {
    // If package-lock.json is missing, create it quickly without downloading modules
    if (!fs.existsSync(lockPath)) {
      try {
        await execPromise(`"${npmBin}" i --package-lock-only --ignore-scripts --no-audit`, {
          cwd: repoPath,
          timeout: 20000
        });
      } catch (lockErr) {
        // Continue even if lock generation has warnings
      }
    }

    // Run npm audit --json
    const { stdout } = await execPromise(`"${npmBin}" audit --json`, {
      cwd: repoPath,
      timeout: 30000
    });

    const parsed = JSON.parse(stdout);
    return extractAuditVulnerabilities(parsed);
  } catch (error) {
    // npm audit exits with code 1 when vulnerabilities are found, so stdout has the JSON
    if (error.stdout) {
      try {
        const parsed = JSON.parse(error.stdout);
        return extractAuditVulnerabilities(parsed);
      } catch (e) {
        // Fallback if stdout couldn't be parsed
      }
    }
    return [];
  }
}

/**
 * Normalizes npm audit output into simple, concise findings
 */
function extractAuditVulnerabilities(auditData) {
  const issues = [];
  const vulnerabilities = auditData.vulnerabilities || {};

  for (const [pkgName, detail] of Object.entries(vulnerabilities)) {
    const primaryVia = Array.isArray(detail.via) && detail.via.length > 0 && typeof detail.via[0] === 'object'
      ? detail.via[0]
      : null;

    const title = primaryVia?.title || `Vulnerability in ${pkgName}`;
    const advisoryUrl = primaryVia?.url || '';

    // Convert severity into standard labels
    const rawSeverity = (detail.severity || 'moderate').toUpperCase();
    const severity = rawSeverity === 'MODERATE' ? 'MEDIUM' : rawSeverity;

    issues.push({
      tool: 'npm audit',
      category: 'Dependency Vulnerability',
      target: pkgName,
      file: 'package.json',
      line: null,
      severity: severity,
      title: title,
      description: `Package "${pkgName}" has a known security flaw (${title}).`,
      recommendation: detail.fixAvailable
        ? `Upgrade package: Run "npm install ${pkgName}@latest"`
        : `Check "${pkgName}" maintainers repo or replace with an alternative.`
    });
  }

  return issues;
}

module.exports = { runNpmAudit };

