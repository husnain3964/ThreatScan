const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const REPO_URL = 'https://github.com/farazahmed879/service-desk-back-end.git';
const FRAMES_DIR = path.join(__dirname, '..', 'temp', 'video_frames');

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function record() {
  if (!fs.existsSync(FRAMES_DIR)) {
    fs.mkdirSync(FRAMES_DIR, { recursive: true });
  }

  // Clean old frames
  const oldFiles = fs.readdirSync(FRAMES_DIR);
  for (const f of oldFiles) {
    if (f.endsWith('.png')) fs.unlinkSync(path.join(FRAMES_DIR, f));
  }

  console.log('Launching Chrome...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,850']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 850, deviceScaleFactor: 1 });

  let frameIdx = 0;
  async function snap(count = 1, delay = 250) {
    for (let i = 0; i < count; i++) {
      try {
        const filename = path.join(FRAMES_DIR, `frame_${String(frameIdx++).padStart(4, '0')}.png`);
        await page.screenshot({ path: filename, type: 'png' });
      } catch (e) {
        console.warn('Screenshot frame warn:', e.message);
      }
      if (delay > 0) await sleep(delay);
    }
  }

  console.log('Navigating to http://localhost:3000...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(1500);

  // 1. Initial Hero frames
  console.log('Capturing Initial Screen...');
  await snap(3, 400);

  // 2. Type URL
  console.log('Typing repository URL...');
  const inputSelector = 'input[type="url"]';
  await page.waitForSelector(inputSelector);
  await page.click(inputSelector);
  
  // Clear any existing value and type
  await page.evaluate(() => {
    const el = document.querySelector('input[type="url"]');
    if (el) el.value = '';
  });
  await page.type(inputSelector, REPO_URL, { delay: 20 });
  await snap(2, 300);

  // 3. Click Scan Button
  console.log('Starting scan...');
  const submitButtonSelector = 'button[type="button"]';
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const scanBtn = buttons.find(b => b.textContent.includes('Run Security Audit'));
    if (scanBtn) scanBtn.click();
  });
  await sleep(1000);
  await snap(2, 300);

  // 4. Capture scanning in progress
  console.log('Capturing scanning progress...');
  let maxScanTimeMs = 45000;
  let startTime = Date.now();
  let finished = false;

  while (Date.now() - startTime < maxScanTimeMs) {
    await snap(1, 350);

    // Check if report appeared
    let hasReport = false;
    try {
      hasReport = await page.evaluate(() => {
        return document.body.innerText.includes('Audit Complete') ||
               document.body.innerText.includes('Ephemeral Sandbox Cleared');
      });
    } catch (e) {}

    if (hasReport) {
      console.log('Audit complete detected!');
      finished = true;
      break;
    }
  }

  // 5. Capture Report Dashboard
  console.log('Capturing final report dashboard...');
  await snap(6, 400);

  // Scroll down slightly to showcase findings
  try {
    await page.evaluate(() => window.scrollBy({ top: 380, behavior: 'smooth' }));
  } catch (e) {}
  await sleep(800);
  await snap(6, 400);

  // Scroll down to showcase remediation
  try {
    await page.evaluate(() => window.scrollBy({ top: 450, behavior: 'smooth' }));
  } catch (e) {}
  await sleep(800);
  await snap(6, 400);

  await browser.close();
  console.log(`Done! Captured ${frameIdx} frames.`);
}

record().catch(err => {
  console.error('Error during recording:', err);
  process.exit(1);
});
