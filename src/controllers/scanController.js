const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { cloneRepo, deleteFolder } = require('../services/gitService');
const { runNpmAudit } = require('../services/auditScanner');
const { runSemgrep } = require('../services/semgrepScanner');
const { formatFinalReport } = require('../utils/reportFormatter');

async function handleScan(req, res) {
  const { repoUrl } = req.body;

  if (!repoUrl || typeof repoUrl !== 'string') {
    return res.status(400).json({
      error: 'Please provide a valid repository URL in the request body (e.g. { "repoUrl": "https://github.com/user/repo" }).'
    });
  }

  // Generate unique temp folder path
  const scanId = uuidv4();
  const tempDir = path.join(__dirname, '../../temp');
  const repoPath = path.join(tempDir, scanId);

  // Ensure base temp folder exists
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  try {
    console.log(`[Scan ${scanId}] Cloning: ${repoUrl}`);
    await cloneRepo(repoUrl, repoPath);

    console.log(`[Scan ${scanId}] Running npm audit and semgrep scans...`);
    const [auditFindings, semgrepFindings] = await Promise.all([
      runNpmAudit(repoPath),
      runSemgrep(repoPath)
    ]);

    const allFindings = [...auditFindings, ...semgrepFindings];
    const report = formatFinalReport(repoUrl, allFindings);

    console.log(`[Scan ${scanId}] Completed with ${allFindings.length} findings (Grade: ${report.grade})`);
    return res.json({
      success: true,
      data: report
    });

  } catch (error) {
    console.error(`[Scan ${scanId}] Failed:`, error.message);
    return res.status(500).json({
      success: false,
      error: error.message || 'An error occurred while scanning the repository.'
    });
  } finally {
    // ALWAYS remove the cloned repository from disk
    deleteFolder(repoPath);
    console.log(`[Scan ${scanId}] Cleaned up temp folder.`);
  }
}

module.exports = { handleScan };

