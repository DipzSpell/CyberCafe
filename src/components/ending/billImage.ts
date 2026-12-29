/**
 * The bill as a picture: 1080×1920, the shape of a story.
 *
 * Drawn by hand on a canvas rather than captured from the page, so it comes out
 * the same from a 280px phone and a 27-inch monitor. Apps lay their own buttons
 * over the top and bottom of a story, so nothing that matters is up there.
 */

import { BULBS } from '../crt/bulbs'

export interface BillDetails {
  name: string
  machine: string
  minutes: number
  stamp: string
  /** where to find the cafe, printed on the board under the bill */
  site: string
}

const W = 1080
const H = 1920
const DESK = 1150

const SCREEN = 'VT323, Silkscreen, monospace'
const PAINT = "Khand, 'Baloo Bhai 2', sans-serif"
const PRINT = "'Courier New', ui-monospace, monospace"

/** The page may never have drawn these at these weights; canvas will not wait. */
async function loadFonts() {
  const wanted = Promise.all([
    document.fonts.load(`100px VT323`, 'TIME KHATAM'),
    document.fonts.load(`700 100px Khand`, 'साइबर कैफे बिस्कुट'),
    document.fonts.load(`700 100px Khand`, '₹20 mein ek ghanta'),
  ]).catch(() => {})
  // offline or blocked: a plainer bill is better than none
  await Promise.race([wanted, new Promise((r) => setTimeout(r, 2500))])
}

function fill(c: CanvasRenderingContext2D, style: string | CanvasGradient, x: number, y: number, w: number, h: number) {
  c.fillStyle = style
  c.fillRect(x, y, w, h)
}

function box(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  // roundRect is newer than some phones in use
  c.beginPath()
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
}

function linear(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) {
  const g = c.createLinearGradient(x0, y0, x1, y1)
  stops.forEach(([at, colour]) => g.addColorStop(at, colour))
  return g
}

function shadow(c: CanvasRenderingContext2D, colour: string, blur: number, y = 0) {
  c.shadowColor = colour
  c.shadowBlur = blur
  c.shadowOffsetY = y
}

/** Centred text with letter-spacing, which older Safari cannot do on a canvas. */
function spaced(c: CanvasRenderingContext2D, text: string, x: number, y: number, gap: number) {
  const chars = [...text]
  const widths = chars.map((ch) => c.measureText(ch).width)
  let at = x - (widths.reduce((a, b) => a + b, 0) + gap * (chars.length - 1)) / 2
  c.textAlign = 'left'
  chars.forEach((ch, i) => {
    c.fillText(ch, at, y)
    at += widths[i] + gap
  })
}

/** Set the font as large as it goes, up to `size`, without passing `max` wide. */
function fit(c: CanvasRenderingContext2D, text: string, font: (px: number) => string, size: number, max: number) {
  c.font = font(size)
  const width = c.measureText(text).width
  if (width > max) c.font = font(Math.floor((size * max) / width))
}

function drawRoom(c: CanvasRenderingContext2D) {
  fill(c, '#1FB2B5', 0, 0, W, 760)
  fill(c, '#FFC629', 0, 760, W, 18)
  fill(c, '#D9387F', 0, 778, W, DESK - 778)

  const lamp = c.createRadialGradient(W / 2, 0, 0, W / 2, 0, 900)
  lamp.addColorStop(0, 'rgba(255,250,215,0.55)')
  lamp.addColorStop(1, 'rgba(255,250,215,0)')
  fill(c, lamp, 0, 0, W, DESK)

  fill(c, '#C06A2C', 0, DESK, W, H - DESK)
  for (let x = 0, i = 0; x < W; x += 37 + (i % 3) * 9, i++) {
    fill(c, 'rgba(90,35,5,0.22)', x, DESK, 4, H - DESK)
    fill(c, 'rgba(255,205,130,0.16)', x + 20, DESK, 6, H - DESK)
  }
  fill(c, linear(c, 0, DESK, 0, H, [[0, 'rgba(60,15,0,0.5)'], [0.3, 'rgba(60,15,0,0)'], [1, 'rgba(60,15,0,0.35)']]), 0, DESK, W, H - DESK)

  const corners = c.createRadialGradient(W / 2, 860, 500, W / 2, 860, 1250)
  corners.addColorStop(0, 'rgba(20,8,60,0)')
  corners.addColorStop(1, 'rgba(20,8,60,0.45)')
  fill(c, corners, 0, 0, W, H)
}

function drawLights(c: CanvasRenderingContext2D) {
  const k = 2.25
  c.save()
  c.scale(k, k)
  c.translate(0, 34)
  for (let i = 0; i < 2; i++) {
    c.beginPath()
    c.moveTo(0, 6)
    c.quadraticCurveTo(120, 70, 240, 6)
    c.strokeStyle = '#173B3F'
    c.lineWidth = 2
    c.stroke()
    for (const b of BULBS) {
      const y = b.y + 9
      c.fillStyle = b.c
      for (const [r, a] of [[26, 0.14], [17, 0.24], [10, 0.45]]) {
        c.globalAlpha = a
        c.beginPath()
        c.arc(b.x, y, r, 0, Math.PI * 2)
        c.fill()
      }
      c.globalAlpha = 1
      fill(c, '#173B3F', b.x - 2.5, b.y - 1, 5, 5)
      c.fillStyle = b.c
      c.beginPath()
      c.ellipse(b.x, y, 4.5, 6.5, 0, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = 'rgba(255,255,255,0.7)'
      c.beginPath()
      c.ellipse(b.x, y, 2.4, 4, 0, 0, Math.PI * 2)
      c.fill()
    }
    c.translate(240, 0)
  }
  c.restore()
}

function drawBoard(c: CanvasRenderingContext2D) {
  c.save()
  c.translate(W / 2, 330)
  c.rotate(-0.012)
  shadow(c, 'rgba(0,0,0,0.55)', 26, 12)
  box(c, -310, -82, 620, 164, 6)
  c.fillStyle = '#C1352A'
  c.fill()
  shadow(c, 'transparent', 0)
  c.fillStyle = linear(c, 0, -82, 0, 82, [[0, 'rgba(255,255,255,0.26)'], [0.4, 'rgba(255,255,255,0.05)'], [1, 'rgba(0,0,0,0.26)']])
  c.fill()
  c.fillStyle = 'rgba(0,0,0,0.55)'
  for (const x of [-284, 284]) {
    c.beginPath()
    c.arc(x, -56, 8, 0, Math.PI * 2)
    c.fill()
  }
  c.font = `700 142px ${PAINT}`
  c.textAlign = 'center'
  c.fillStyle = '#D8CDB4'
  shadow(c, 'rgba(0,0,0,0.5)', 4, 5)
  c.fillText('साइबर कैफे', 0, 50)
  c.restore()
}

function drawMonitor(c: CanvasRenderingContext2D) {
  c.save()
  shadow(c, 'rgba(0,0,0,0.5)', 50, 26)
  box(c, 70, 450, 940, 770, 46)
  c.fillStyle = '#D8CDB4'
  c.fill()
  shadow(c, 'transparent', 0)
  c.fillStyle = linear(c, 0, 450, 0, 1220, [[0, 'rgba(255,255,255,0.42)'], [0.25, 'rgba(255,255,255,0)'], [1, 'rgba(70,50,10,0.4)']])
  c.fill()
  box(c, 122, 500, 836, 630, 54)
  c.fillStyle = '#000'
  c.fill()
  c.strokeStyle = 'rgba(0,0,0,0.35)'
  c.lineWidth = 6
  c.stroke()

  // the headline is still the brightest thing in the picture
  c.fillStyle = '#8FE3C4'
  c.font = `166px ${SCREEN}`
  shadow(c, 'rgba(143,227,196,0.75)', 38)
  spaced(c, 'TIME KHATAM', W / 2, 642, 2)
  c.restore()
}

function drawBill(c: CanvasRenderingContext2D, d: BillDetails) {
  const w = 620
  const h = 720
  c.save()
  c.translate(W / 2, 700)
  c.rotate(-0.035)
  c.translate(-w / 2, 0)

  // torn off against the counter edge, top and bottom
  const teeth = 17
  const rip = (i: number) => [6, 0, 9, 2, 12, 4, 11, 0, 9][i % 9]
  c.beginPath()
  for (let i = 0; i <= teeth; i++) c.lineTo((w * i) / teeth, rip(i))
  for (let i = teeth; i >= 0; i--) c.lineTo((w * i) / teeth, h - rip(i + 4))
  c.closePath()
  shadow(c, 'rgba(0,0,0,0.6)', 44, 20)
  c.fillStyle = '#F1ECDF'
  c.fill()
  shadow(c, 'transparent', 0)

  const left = 50
  const right = w - 50
  const ink = (a: number) => (c.fillStyle = `rgba(0,0,0,${a})`)
  const rule = (y: number) => {
    c.setLineDash([10, 8])
    c.strokeStyle = 'rgba(0,0,0,0.45)'
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(left, y)
    c.lineTo(right, y)
    c.stroke()
  }
  const row = (label: string, value: string, y: number, size = 37) => {
    const font = (px: number) => `700 ${px}px ${PRINT}`
    c.font = font(size)
    c.textAlign = 'left'
    c.fillText(label, left, y)
    const room = right - left - c.measureText(label).width - 30
    fit(c, value, font, size, room)
    c.textAlign = 'right'
    c.fillText(value, right, y)
  }

  ink(0.85)
  c.font = `700 50px ${PRINT}`
  spaced(c, 'CYBER CAFE', w / 2, 88, 10)
  ink(0.65)
  c.font = `700 36px ${PRINT}`
  spaced(c, '** BILL **', w / 2, 138, 5)
  ink(0.55)
  c.font = `700 32px ${PRINT}`
  spaced(c, d.stamp, w / 2, 186, 1)
  rule(222)
  ink(0.85)
  row('NAAM', d.name, 280)
  row('MACHINE', d.machine, 334)
  row('DURATION', `${d.minutes} MIN`, 388)
  rule(424)
  row('TOTAL', '₹20.00', 488, 46)
  rule(522)
  ink(0.65)
  c.font = `700 36px ${PRINT}`
  spaced(c, 'DHANYAVAAD', w / 2, 590, 5)
  spaced(c, 'PHIR AANA', w / 2, 642, 5)
  c.restore()
}

function drawSite(c: CanvasRenderingContext2D, site: string) {
  c.save()
  c.translate(W / 2, 1540)
  c.rotate(0.01)
  shadow(c, 'rgba(0,0,0,0.5)', 26, 12)
  box(c, -420, -76, 840, 176, 10)
  c.fillStyle = '#FFC629'
  c.fill()
  shadow(c, 'transparent', 0)
  box(c, -408, -64, 816, 152, 5)
  c.fillStyle = '#1C3FA8'
  c.fill()
  c.textAlign = 'center'
  c.fillStyle = '#fff'
  fit(c, site, (px) => `700 ${px}px ${PAINT}`, 84, 750)
  c.fillText(site, 0, 16)
  c.fillStyle = '#FFD84D'
  c.font = `700 46px ${PAINT}`
  c.fillText('₹20 mein ek ghanta. Tum bhi aao.', 0, 68)
  c.restore()
}

/** Cutting chai and a packet of biscuits, for the empty end of the desk. */
function drawSnacks(c: CanvasRenderingContext2D) {
  c.save()
  c.translate(250, 1770)
  c.rotate(-0.09)
  shadow(c, 'rgba(0,0,0,0.45)', 20, 12)
  box(c, -150, -62, 300, 124, 8)
  c.fillStyle = '#E02F3C'
  c.fill()
  shadow(c, 'transparent', 0)
  for (const x of [-150, 104]) {
    fill(c, '#FFF6DC', x, -62, 46, 124)
    fill(c, '#FFC629', x + 16, -62, 14, 124)
  }
  fill(c, linear(c, 0, -62, 0, 62, [[0, 'rgba(255,255,255,0.35)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.25)']]), -150, -62, 300, 124)
  c.font = `700 62px ${PAINT}`
  c.textAlign = 'center'
  c.fillStyle = '#fff'
  c.fillText('बिस्कुट', 0, 22)
  c.restore()

  c.save()
  c.translate(850, 1680)
  const glass = (top: number, bottom: number) => {
    const at = (y: number) => 70 - (y / 190) * 16
    c.beginPath()
    c.moveTo(-at(top), top)
    c.lineTo(at(top), top)
    c.lineTo(at(bottom), bottom)
    c.lineTo(-at(bottom), bottom)
    c.closePath()
  }
  shadow(c, 'rgba(0,0,0,0.45)', 24, 12)
  glass(48, 182)
  c.fillStyle = '#B06A35'
  c.fill()
  shadow(c, 'transparent', 0)
  fill(c, '#D9A066', -65, 48, 130, 9)
  glass(0, 190)
  c.fillStyle = linear(c, -70, 0, 70, 0, [[0, 'rgba(255,255,255,0.45)'], [0.25, 'rgba(255,255,255,0.12)'], [0.8, 'rgba(255,255,255,0.08)'], [1, 'rgba(255,255,255,0.4)']])
  c.fill()
  c.strokeStyle = 'rgba(255,255,255,0.65)'
  c.lineWidth = 4
  c.stroke()
  c.restore()
}

export async function renderBill(details: BillDetails): Promise<Blob> {
  await loadFonts()
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  if (!c) throw new Error('no canvas')

  drawRoom(c)
  drawLights(c)
  drawBoard(c)
  drawMonitor(c)
  drawBill(c, details)
  drawSite(c, details.site)
  drawSnacks(c)

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('no image'))),
      'image/jpeg',
      0.92,
    ),
  )
}
