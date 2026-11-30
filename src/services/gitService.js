const { execFile, execSync } = require('child_process');
const util = require('util');
const fs = require('fs');
const execFilePromise = util.promisify(execFile);

/**
 * Clones a Git repository into target directory.
 * Uses --depth 1 for fast shallow cloning.
 */
async function cloneRepo(repoUrl, targetPath) {
  const sanitizedUrl = repoUrl.trim();
  if (!/^https?:\/\/|^git@/.test(sanitizedUrl)) {
    throw new Error('Invalid repository URL. Must start with http://, https://, or git@');
  }

  try {
    await execFilePromise(
      'git',
      ['clone', '--depth', '1', sanitizedUrl, targetPath],
      {
        timeout: 90000,
        env: {
          ...process.env,
          GIT_TERMINAL_PROMPT: '0'
        }
      }
    );
  } catch (err) {
    if (err.message && err.message.includes('Authentication failed')) {
      throw new Error('Git repository is private or requires authentication. Please provide a public repository or upload a .ZIP file.');
    }
    if (err.message && err.message.includes('not found')) {
      throw new Error('Git repository was not found. Please verify the URL.');
    }
    throw new Error(`Failed to clone repository: ${err.message}`);
  }
}

/**
 * Safely removes a directory and all its contents (handles Windows file locks and read-only attributes).
 */
function deleteFolder(targetPath) {
  try {
    if (fs.existsSync(targetPath)) {
      if (process.platform === 'win32') {
        try {
          execSync(`attrib -r "${targetPath}\\*.*" /s /d`, { stdio: 'ignore' });
        } catch (e) {}
      }
      fs.rmSync(targetPath, { recursive: true, force: true, maxRetries: 3, retryDelay: 500 });
    }
  } catch (err) {
    console.error(`Failed to clean up directory ${targetPath}:`, err.message);
  }
}

module.exports = { cloneRepo, deleteFolder };

