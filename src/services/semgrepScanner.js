const { exec } = require('child_process');
const util = require('util');
const fs = require('fs');
const path = require('path');
const os = require('os');
const execPromise = util.promisify(exec);

/**
 * Runs Semgrep static analysis on the target repository.
 */
async function runSemgrep(repoPath) {
  // Generate a temp output file for clean JSON parsing
  const outputFile = path.join(os.tmpdir(), `semgrep_${Date.now()}_${Math.random().toString(36).substring(7)}.json`);

  try {
    // We use p/default ruleset with metrics off
    const cmd = `semgrep scan --config p/default --json --output "${outputFile}" --metrics=off "${repoPath}"`;
    
    // Semgrep exits with code 1 if findings exist, or 0 if clean
    try {
      await execPromise(cmd, { timeout: 120000 });
    } catch (execErr) {
      // If outputFile exists, execution produced valid results despite exit code
      if (!fs.existsSync(outputFile)) {
        console.warn('Semgrep error:', execErr.message);
        return [];
      }
    }

    if (fs.existsSync(outputFile)) {
      const raw = fs.readFileSync(outputFile, 'utf-8');
      const data = JSON.parse(raw);
      return extractSemgrepIssues(data, repoPath);
    }

    return [];
  } catch (err) {
    console.error('Semgrep scan failed:', err.message);
    return [];
  } finally {
    // Clean up temporary output file
    if (fs.existsSync(outputFile)) {
      try {
        fs.unlinkSync(outputFile);
      } catch (e) {}
    }
  }
}

/**
 * Normalizes Semgrep results into simple, concise findings
 */
function extractSemgrepIssues(data, basePath) {
  const issues = [];
  const results = data.results || [];

  for (const item of results) {
    // Make file path relative to repoPath for cleaner display
    const relativePath = path.relative(basePath, item.path);
    const startLine = item.start?.line || 1;
    const rawSeverity = (item.extra?.severity || 'warning').toUpperCase();

    // Map severity to standard labels
    let severity = 'MEDIUM';
    if (rawSeverity === 'ERROR') severity = 'HIGH';
    else if (rawSeverity === 'WARNING') severity = 'MEDIUM';
    else if (rawSeverity === 'INFO') severity = 'LOW';

    // Get concise message (take first sentence)
    const rawMessage = (item.extra?.message || 'Potential code issue detected').trim();
    const firstSentence = rawMessage.split('\n')[0].split('. ')[0] + '.';

    // Check if semgrep provided an autofix
    const fixSuggestion = item.extra?.fix
      ? `Suggested replacement: ${item.extra.fix}`
      : `Review line ${startLine} and follow safe coding guidelines for this rule.`;

    issues.push({
      tool: 'semgrep',
      category: 'Code Vulnerability',
      target: item.check_id || 'rule',
      file: relativePath || item.path,
      line: startLine,
      severity: severity,
      title: item.check_id ? item.check_id.split('.').pop() : 'Security Flaw',
      description: firstSentence,
      recommendation: fixSuggestion
    });
  }

  return issues;
}

module.exports = { runSemgrep };

