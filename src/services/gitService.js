const { exec } = require('child_process');
const util = require('util');
const fs = require('fs');
const execPromise = util.promisify(exec);

/**
 * Clones a Git repository into target directory.
 * Uses --depth 1 for fast shallow cloning.
 */
async function cloneRepo(repoUrl, targetPath) {
  // Validate that repoUrl looks like a valid git / http url
  const sanitizedUrl = repoUrl.trim();
  if (!/^https?:\/\/|^git@/.test(sanitizedUrl)) {
    throw new Error('Invalid repository URL. Must start with http://, https://, or git@');
  }

  // Clone shallow to save bandwidth and disk space
  const command = `git clone --depth 1 "${sanitizedUrl}" "${targetPath}"`;
  await execPromise(command);
}

/**
 * Safely removes a directory and all its contents.
 */
function deleteFolder(targetPath) {
  try {
    if (fs.existsSync(targetPath)) {
      fs.rmSync(targetPath, { recursive: true, force: true });
    }
  } catch (err) {
    console.error(`Failed to clean up directory ${targetPath}:`, err.message);
  }
}

module.exports = { cloneRepo, deleteFolder };

