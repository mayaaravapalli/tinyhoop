export const W = 320
export const H = 380

export const GRAVITY = 0.38
export const BOUNCE = 0.62
export const BALL_R = 13
export const MIN_POWER = 10
export const MAX_POWER = 26
export const CHARGE_FULL_MS = 1400

export type Vec = { x: number; y: number }

export type Ball = {
  x: number
  y: number
  vx: number
  vy: number
  active: boolean
}

export type Hoop = {
  x: number
  y: number
  w: number
  rimY: number
}

export function randomHoop(prev?: Hoop): Hoop {
  const margin = 52
  let x = W / 2
  for (let i = 0; i < 12; i++) {
    x = margin + Math.random() * (W - margin * 2)
    if (!prev || Math.abs(x - prev.x) >= 55) break
  }
  const rimY = 92 + Math.floor(Math.random() * 28)
  return { x, y: rimY - 46, w: 54, rimY }
}

export function startBall(): Ball {
  return {
    x: W / 2,
    y: H - 52,
    vx: 0,
    vy: 0,
    active: false,
  }
}

export function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

export function dist(x1: number, y1: number, x2: number, y2: number) {
  return Math.hypot(x2 - x1, y2 - y1)
}

export function powerFromCharge(charge: number): number {
  return MIN_POWER + clamp(charge, 0, 1) * (MAX_POWER - MIN_POWER)
}

export function powerBarColor(charge: number): string {
  const t = clamp(charge, 0, 1)
  const r = Math.round(126 + (255 - 126) * t)
  const g = Math.round(232 + (107 - 232) * t)
  const b = Math.round(122 + (90 - 122) * t)
  return `rgb(${r}, ${g}, ${b})`
}

export function velocityFromCharge(from: Vec, charge: number, aimX: number, aimY: number): Vec {
  const dx = aimX - from.x
  const dy = aimY - from.y
  const mag = Math.hypot(dx, dy)
  const speed = powerFromCharge(charge)

  if (mag < 12) {
    return { x: 0, y: -speed }
  }

  return { x: (dx / mag) * speed, y: (dy / mag) * speed }
}

export function predictArc(from: Vec, charge: number, aimX: number, aimY: number, steps = 14): Vec[] {
  let px = from.x
  let py = from.y
  const vel = velocityFromCharge(from, charge, aimX, aimY)
  let pvx = vel.x
  let pvy = vel.y
  const points: Vec[] = []

  for (let i = 0; i < steps; i++) {
    pvy += GRAVITY
    px += pvx
    py += pvy
    points.push({ x: px, y: py })
  }

  return points
}

export type ShotResult = 'playing' | 'swish' | 'miss'

export function stepBall(ball: Ball, hoop: Hoop): { ball: Ball; result: ShotResult; rimHit: boolean; floorHit: boolean } {
  if (!ball.active) return { ball, result: 'playing', rimHit: false, floorHit: false }

  let { x, y, vx, vy } = ball
  vy += GRAVITY
  x += vx
  y += vy

  let rimHit = false
  let floorHit = false
  let result: ShotResult = 'playing'

  const leftRim = { x: hoop.x - hoop.w / 2, y: hoop.rimY }
  const rightRim = { x: hoop.x + hoop.w / 2, y: hoop.rimY }
  const rimR = 5

  for (const rim of [leftRim, rightRim]) {
    const d = dist(x, y, rim.x, rim.y)
    if (d < BALL_R + rimR) {
      rimHit = true
      const nx = (x - rim.x) / (d || 1)
      const ny = (y - rim.y) / (d || 1)
      const dot = vx * nx + vy * ny
      vx = (vx - 2 * dot * nx) * BOUNCE
      vy = (vy - 2 * dot * ny) * BOUNCE
      x = rim.x + nx * (BALL_R + rimR + 1)
      y = rim.y + ny * (BALL_R + rimR + 1)
    }
  }

  if (x - BALL_R < 8) {
    x = 8 + BALL_R
    vx = Math.abs(vx) * BOUNCE
    rimHit = true
  } else if (x + BALL_R > W - 8) {
    x = W - 8 - BALL_R
    vx = -Math.abs(vx) * BOUNCE
    rimHit = true
  }

  const floorY = H - 28
  if (y + BALL_R > floorY) {
    y = floorY - BALL_R
    vy = -Math.abs(vy) * BOUNCE
    vx *= 0.92
    floorHit = true
    if (Math.abs(vy) < 0.35 && Math.abs(vx) < 0.35) {
      result = 'miss'
    }
  }

  const inHoopX = Math.abs(x - hoop.x) < hoop.w / 2 - 4
  const fallingThrough = vy > 0.5 && y > hoop.rimY && y < hoop.rimY + BALL_R + 12
  if (inHoopX && fallingThrough) {
    result = 'swish'
  }

  if (y + BALL_R < -20 || x < -30 || x > W + 30) {
    result = 'miss'
  }

  return {
    ball: { x, y, vx, vy, active: result === 'playing' },
    result,
    rimHit,
    floorHit,
  }
}
