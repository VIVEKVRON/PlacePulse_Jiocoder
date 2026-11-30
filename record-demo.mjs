import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'

const LIVE_URL =
  process.env.DEMO_URL || 'https://placepulse-jiocoder.vercel.app'
const VIEWPORT = { width: 1920, height: 1080 }
const OUTPUT_WEBM = path.resolve(import.meta.dirname, 'raw_demo.webm')
const OUTPUT_MP4 = path.resolve(import.meta.dirname, 'raw_demo.mp4')

function resolveChromiumExecutable() {
  const defaultPath = chromium.executablePath()
  if (defaultPath && fs.existsSync(defaultPath)) {
    return defaultPath
  }

  const msPlaywrightDir = path.join(
    process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'),
    'ms-playwright'
  )
  if (fs.existsSync(msPlaywrightDir)) {
    const dirs = fs
      .readdirSync(msPlaywrightDir)
      .filter((d) => d.startsWith('chromium-'))
      .sort()
      .reverse()
    for (const dir of dirs) {
      const candidate = path.join(
        msPlaywrightDir,
        dir,
        'chrome-win64',
        'chrome.exe'
      )
      if (fs.existsSync(candidate)) {
        return candidate
      }
    }
  }

  const systemChrome =
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  if (fs.existsSync(systemChrome)) {
    return systemChrome
  }

  return undefined
}

const cursorState = { x: 960, y: 540 }

async function glideMouseTo(page, targetX, targetY, steps = 10) {
  const startX = cursorState.x
  const startY = cursorState.y
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    // Smooth cubic ease-in-out
    const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    const nextX = startX + (targetX - startX) * eased
    const nextY = startY + (targetY - startY) * eased
    await page.mouse.move(nextX, nextY)
    await page.waitForTimeout(8)
  }
  cursorState.x = targetX
  cursorState.y = targetY
}

async function getElementCenter(locator) {
  await locator.waitFor({ state: 'visible', timeout: 10000 })
  await locator.scrollIntoViewIfNeeded()
  const box = await locator.boundingBox()
  if (!box) {
    throw new Error('Target element has no bounding box')
  }
  return {
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
  }
}

async function smoothHover(page, selector, pauseMs = 900) {
  const locator = page.locator(selector).first()
  const { x, y } = await getElementCenter(locator)
  await glideMouseTo(page, x, y, 10)
  await page.waitForTimeout(pauseMs)
}

async function smoothClick(page, selector, pauseAfterMs = 600) {
  const locator = page.locator(selector).first()
  const { x, y } = await getElementCenter(locator)
  await glideMouseTo(page, x, y, 10)
  await page.mouse.down()
  await page.waitForTimeout(50)
  await page.mouse.up()
  if (pauseAfterMs > 0) {
    await page.waitForTimeout(pauseAfterMs)
  }
}

async function injectDemoCursor(context) {
  await context.addInitScript(() => {
    if (!window.sessionStorage.getItem('__placepulse_demo_fresh')) {
      window.localStorage.clear()
      window.sessionStorage.setItem('__placepulse_demo_fresh', '1')
    }

    const mountCursor = () => {
      if (document.getElementById('__demo_cursor')) return
      const style = document.createElement('style')
      style.textContent = `
        #__demo_cursor {
          position: fixed;
          top: 0;
          left: 0;
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.92);
          border: 2px solid #6366f1;
          box-shadow: 0 2px 12px rgba(99, 102, 241, 0.55), 0 1px 4px rgba(0, 0, 0, 0.7);
          pointer-events: none;
          z-index: 2147483647;
          transform: translate3d(-100px, -100px, 0) scale(1);
          transition: transform 90ms ease-out, opacity 180ms ease;
          margin-left: -9px;
          margin-top: -9px;
        }
        #__demo_cursor.is-down {
          transform: translate3d(var(--cx, -100px), var(--cy, -100px), 0) scale(0.78);
          border-color: #a5b4fc;
        }
      `
      document.head.appendChild(style)

      const cursor = document.createElement('div')
      cursor.id = '__demo_cursor'
      document.body.appendChild(cursor)

      let cx = 960
      let cy = 540
      const updatePos = (x, y, down) => {
        cx = x
        cy = y
        cursor.style.setProperty('--cx', `${x}px`)
        cursor.style.setProperty('--cy', `${y}px`)
        cursor.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${down ? 0.78 : 1})`
      }

      window.addEventListener(
        'mousemove',
        (e) => updatePos(e.clientX, e.clientY, false),
        { passive: true }
      )
      window.addEventListener(
        'mousedown',
        (e) => {
          cursor.classList.add('is-down')
          updatePos(e.clientX, e.clientY, true)
        },
        { passive: true }
      )
      window.addEventListener(
        'mouseup',
        () => {
          cursor.classList.remove('is-down')
          updatePos(cx, cy, false)
        },
        { passive: true }
      )
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountCursor, { once: true })
    } else {
      mountCursor()
    }
  })
}

async function run() {
  const tempVideoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'placepulse-rec-'))
  const executablePath = resolveChromiumExecutable()
  console.log(`Using Chromium: ${executablePath ?? 'Playwright default'}`)
  console.log(`Target URL: ${LIVE_URL}`)

  const browser = await chromium.launch({
    headless: true,
    executablePath,
    args: ['--disable-dev-shm-usage', '--no-sandbox'],
  })

  let videoPath
  const consoleErrors = []

  try {
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 1,
      colorScheme: 'dark',
      recordVideo: {
        dir: tempVideoDir,
        size: VIEWPORT,
      },
    })

    await injectDemoCursor(context)
    const page = await context.newPage()
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text())
      }
    })

    const startTime = Date.now()
    const elapsedSec = () => ((Date.now() - startTime) / 1000).toFixed(1)

    // Scene 1 — Landing & Kanban Pipeline Overview (0s–9s)
    console.log('[Scene 1] Landing & Kanban Pipeline Overview')
    await page.goto(LIVE_URL, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.mouse.move(cursorState.x, cursorState.y)
    await page.waitForTimeout(2200)

    await smoothHover(page, '[data-testid="drive-card-drive-atlassian"]', 900)
    await smoothHover(page, '[data-testid="drive-card-drive-juspay"]', 900)
    console.log(`  Scene 1 complete at ${elapsedSec()}s`)

    // Scene 2 — AI Placement Notice Parser (9s–21s)
    console.log('[Scene 2] AI Placement Notice Parser')
    await smoothClick(page, '[data-testid="parse-notice-cta"]', 1100)
    await smoothClick(page, '[data-testid="sample-chip-sample-nvidia"]', 400)
    await page
      .locator('[data-testid="create-parsed-drive-button"]')
      .waitFor({ state: 'visible', timeout: 12000 })
    await smoothHover(page, '[data-testid="parsed-company-input"]', 1800)

    await smoothClick(page, '[data-testid="create-parsed-drive-button"]', 700)
    // Close the newly opened NVIDIA drawer so Scene 3 highlights a fully populated drive
    await page.keyboard.press('Escape')
    await page.waitForTimeout(800)
    console.log(`  Scene 2 complete at ${elapsedSec()}s`)

    // Scene 3 — Slide-Over Company Prep Drawer & Resume Match (21s–34s)
    console.log('[Scene 3] Slide-Over Company Prep Drawer & Resume Match')
    await smoothClick(
      page,
      '[data-testid="drive-card-drive-atlassian"] button:first-child',
      1100
    )
    await smoothClick(page, '[data-testid="drawer-tab-prep"]', 450)
    await smoothClick(page, '[data-testid="prep-item-atlassian-prep-2"]', 350)
    await smoothClick(page, '[data-testid="prep-item-atlassian-prep-4"]', 1000)
    await smoothClick(page, '[data-testid="drawer-tab-questions"]', 1200)
    await smoothClick(page, '[data-testid="drawer-tab-resume"]', 1600)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(450)
    console.log(`  Scene 3 complete at ${elapsedSec()}s`)

    // Scene 4 — Live Eligibility Reactivity (34s–42s)
    console.log('[Scene 4] Live Eligibility Reactivity')
    await smoothClick(page, '[data-testid="settings-trigger"]', 450)
    const cgpaInput = page.locator('[data-testid="settings-cgpa-input"]')
    const cgpaBox = await getElementCenter(cgpaInput)
    await glideMouseTo(page, cgpaBox.x, cgpaBox.y, 10)
    await cgpaInput.click({ clickCount: 3 })
    await cgpaInput.fill('7.0')
    await page.waitForTimeout(300)

    await smoothClick(page, '[data-testid="save-settings-button"]', 2200)
    await smoothClick(page, '[data-testid="settings-trigger"]', 350)
    await smoothClick(page, '[data-testid="reset-demo-button"]', 800)
    console.log(`  Scene 4 complete at ${elapsedSec()}s`)

    // Scene 5 — Deadlines & Analytics Views (42s–48s)
    console.log('[Scene 5] Deadlines & Analytics Views')
    await smoothClick(page, '[data-testid="nav-tab-deadlines"]', 400)
    await smoothClick(page, '[data-testid="deadline-filter-48h"]', 1800)
    await smoothClick(page, '[data-testid="nav-tab-analytics"]', 2800)
    console.log(`  Scene 5 complete at ${elapsedSec()}s`)

    const video = page.video()
    await context.close()
    videoPath = await video?.path()
  } finally {
    await browser.close()
  }

  if (!videoPath || !fs.existsSync(videoPath)) {
    throw new Error('Playwright did not produce a recorded video file')
  }

  fs.copyFileSync(videoPath, OUTPUT_WEBM)
  fs.rmSync(tempVideoDir, { recursive: true, force: true })
  console.log(`Saved WebM: ${OUTPUT_WEBM}`)

  // Convert raw_demo.webm to 60fps MP4 via ffmpeg
  try {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-i',
        OUTPUT_WEBM,
        '-r',
        '60',
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-preset',
        'fast',
        '-crf',
        '18',
        '-movflags',
        '+faststart',
        OUTPUT_MP4,
      ],
      { stdio: 'inherit' }
    )
    console.log(`Saved 60fps MP4: ${OUTPUT_MP4}`)
  } catch (err) {
    console.warn('ffmpeg conversion failed:', err?.message ?? err)
  }

  // Confirm duration using ffprobe
  const targetProbe = fs.existsSync(OUTPUT_MP4) ? OUTPUT_MP4 : OUTPUT_WEBM
  const durationOut = execFileSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=noprint_wrappers=1:nokey=1',
      targetProbe,
    ],
    { encoding: 'utf-8' }
  ).trim()

  console.log(`Verified duration (${path.basename(targetProbe)}): ${durationOut}s`)
  console.log(`Console errors captured: ${consoleErrors.length}`)
  if (consoleErrors.length > 0) {
    console.log(consoleErrors)
  }
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
