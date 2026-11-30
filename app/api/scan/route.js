import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

const AdmZip = require('adm-zip');
const { cloneRepo, deleteFolder } = require('../../../src/services/gitService');
const { runNpmAudit } = require('../../../src/services/auditScanner');
const { runSemgrep } = require('../../../src/services/semgrepScanner');
const { formatFinalReport } = require('../../../src/utils/reportFormatter');

export async function POST(request) {
  console.log('abc');
  const scanId = uuidv4();
  const tempDir = path.join(process.cwd(), 'temp');
  const repoPath = path.join(tempDir, scanId);

  try {
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const contentType = request.headers.get('content-type') || '';
    let targetName = '';
    let scanPath = repoPath;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file');
      const url = formData.get('repoUrl');

      if (file && typeof file === 'object' && file.name) {
        targetName = file.name;
        console.log(`[Next.js Scan ${scanId}] Unpacking ZIP file: ${file.name}`);
        
        fs.mkdirSync(repoPath, { recursive: true });
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        
        const zip = new AdmZip(buffer);
        zip.extractAllTo(repoPath, true);

        // If the zip contains a single root folder (like repo-main/), point scanPath inside it
        const entries = fs.readdirSync(repoPath);
        if (entries.length === 1) {
          const potentialSub = path.join(repoPath, entries[0]);
          if (fs.statSync(potentialSub).isDirectory()) {
            scanPath = potentialSub;
          }
        }
      } else if (url) {
        targetName = url.toString().trim();
        console.log(`[Next.js Scan ${scanId}] Cloning ${targetName}...`);
        await cloneRepo(targetName, repoPath);
      } else {
        return NextResponse.json(
          { success: false, error: 'Please upload a .ZIP file or provide a repository URL.' },
          { status: 400 }
        );
      }
    } else {
      const body = await request.json();
      const { repoUrl } = body;

      if (!repoUrl || typeof repoUrl !== 'string') {
        return NextResponse.json(
          { success: false, error: 'Please provide a valid GitHub repoUrl.' },
          { status: 400 }
        );
      }

      targetName = repoUrl.trim();
      console.log(`[Next.js Scan ${scanId}] Cloning ${targetName}...`);
      await cloneRepo(targetName, repoPath);
    }

    console.log(`[Next.js Scan ${scanId}] Running audit & semgrep on: ${scanPath}`);
    const [auditFindings, semgrepFindings] = await Promise.all([
      runNpmAudit(scanPath),
      runSemgrep(scanPath)
    ]);

    const allFindings = [...auditFindings, ...semgrepFindings];
    const report = formatFinalReport(targetName, allFindings);

    console.log(`[Next.js Scan ${scanId}] Scan complete. Grade: ${report.grade}, Issues: ${allFindings.length}`);

    return NextResponse.json({
      success: true,
      data: report
    });

  } catch (error) {
    console.error(`[Next.js Scan ${scanId}] Error:`, error.message);
    return NextResponse.json(
      { success: false, error: error.message || 'Scan failed to process the project.' },
      { status: 500 }
    );
  } finally {
    // ALWAYS clean up the temporary directory
    deleteFolder(repoPath);
  }
}
