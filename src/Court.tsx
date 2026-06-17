import { useEffect, useRef } from 'react'
import {
  BALL_R,
  CHARGE_FULL_MS,
  H,
  W,
  powerBarColor,
  predictArc,
  randomHoop,
  startBall,
  stepBall,
  velocityFromCharge,
  type Ball,
  type Hoop,
} from './game'
import { playBounceSound, playRimSound, playShootSound, playSwishSound } from './sounds'

type CourtProps = {
  soundOn: boolean
  onResult: (result: 'swish' | 'miss') => void
  resetToken: number
}

const INK = '#25221e'
const COURT = '#f4c896'
const COURT_DARK = '#e8b878'
const BALL = '#e85d04'
const RIM = '#ff6b35'

const BAR_X = 24
const BAR_Y = 12
const BAR_W = W - 48
const BAR_H = 16

function drawPowerBar(ctx: CanvasRenderingContext2D, charging: boolean, charge: number, ballActive: boolean) {
  ctx.fillStyle = '#fffdf7'
  ctx.strokeStyle = INK
  ctx.lineWidth = 2.5
  ctx.fillRect(BAR_X, BAR_Y, BAR_W, BAR_H)
  ctx.strokeRect(BAR_X, BAR_Y, BAR_W, BAR_H)

  if (charging) {
    const fillW = (BAR_W - 4) * charge
    ctx.fillStyle = powerBarColor(charge)
    ctx.fillRect(BAR_X + 2, BAR_Y + 2, fillW, BAR_H - 4)
  } else if (!ballActive) {
    ctx.fillStyle = '#7ee87a'
    ctx.fillRect(BAR_X + 2, BAR_Y + 2, 4, BAR_H - 4)
  }

  ctx.fillStyle = INK
  ctx.font = '700 9px Geist Mono Variable, monospace'
  ctx.textAlign = 'left'
  ctx.fillText('POWER', BAR_X, BAR_Y + BAR_H + 11)
}

function drawHoop(ctx: CanvasRenderingContext2D, hoop: Hoop) {
  const bx = hoop.x
  const by = hoop.y

  ctx.fillStyle = '#fffdf7'
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.fillRect(bx - 34, by - 8, 68, 44)
  ctx.strokeRect(bx - 34, by - 8, 68, 44)

  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.strokeRect(bx - 18, by + 10, 36, 22)

  ctx.strokeStyle = RIM
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(bx - hoop.w / 2, hoop.rimY)
  ctx.lineTo(bx + hoop.w / 2, hoop.rimY)
  ctx.stroke()

  ctx.strokeStyle = INK
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.arc(bx - hoop.w / 2, hoop.rimY, 5, 0, Math.PI * 2)
  ctx.arc(bx + hoop.w / 2, hoop.rimY, 5, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = '#d4d4d4'
  ctx.lineWidth = 1.5
  for (let i = 0; i < 5; i++) {
    const t = i / 4
    const x1 = bx - hoop.w / 2 + 4 + t * (hoop.w - 8)
    ctx.beginPath()
    ctx.moveTo(x1, hoop.rimY + 2)
    ctx.lineTo(bx + (x1 - bx) * 0.15, hoop.rimY + 24)
    ctx.stroke()
  }
}

function drawScene(
  ctx: CanvasRenderingContext2D,
  ball: Ball,
  hoop: Hoop,
  charging: boolean,
  charge: number,
  aimX: number,
  aimY: number,
) {
  ctx.clearRect(0, 0, W, H)

  drawPowerBar(ctx, charging, charge, ball.active)

  ctx.fillStyle = COURT
  ctx.fillRect(0, BAR_Y + BAR_H + 18, W, H - BAR_Y - BAR_H - 18)

  ctx.fillStyle = COURT_DARK
  ctx.fillRect(0, H - 28, W, 28)

  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(8, H - 28)
  ctx.lineTo(W - 8, H - 28)
  ctx.stroke()

  drawHoop(ctx, hoop)

  if (charging) {
    ctx.strokeStyle = '#6c48ff'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(ball.x, ball.y)
    ctx.lineTo(aimX, aimY)
    ctx.stroke()

    const arc = predictArc(ball, charge, aimX, aimY)
    ctx.fillStyle = '#6c48ff88'
    for (const p of arc) {
      ctx.beginPath()
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.fillStyle = '#6c48ff'
    ctx.beginPath()
    ctx.arc(aimX, aimY, 4, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = '#6c48ff'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(aimX - 7, aimY)
    ctx.lineTo(aimX + 7, aimY)
    ctx.moveTo(aimX, aimY - 7)
    ctx.lineTo(aimX, aimY + 7)
    ctx.stroke()
  }

  if (!charging && !ball.active) {
    ctx.fillStyle = '#766e65aa'
    ctx.font = '600 11px Geist Mono Variable, monospace'
    ctx.textAlign = 'center'
    ctx.fillText('hold to charge · move cursor to aim · release to shoot', W / 2, H - 42)
  }

  ctx.fillStyle = BALL
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  if (charging) {
    ctx.strokeStyle = powerBarColor(charge)
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(ball.x, ball.y, BALL_R + 5 + charge * 6, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(ball.x, ball.y, BALL_R - 2, -0.8, 0.8)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(ball.x - BALL_R + 2, ball.y)
  ctx.lineTo(ball.x + BALL_R - 2, ball.y)
  ctx.stroke()
}

function canvasPoint(canvas: HTMLCanvasElement, clientX: number, clientY: number) {
  const rect = canvas.getBoundingClientRect()
  return {
    x: ((clientX - rect.left) / rect.width) * W,
    y: ((clientY - rect.top) / rect.height) * H,
  }
}

export default function Court({ soundOn, onResult, resetToken }: CourtProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ballRef = useRef<Ball>(startBall())
  const hoopRef = useRef<Hoop>(randomHoop())
  const chargingRef = useRef(false)
  const chargeRef = useRef(0)
  const chargeStartRef = useRef(0)
  const aimRef = useRef({ x: W / 2, y: H - 120 })
  const resolvedRef = useRef(false)
  const soundRef = useRef(soundOn)
  const onResultRef = useRef(onResult)

  soundRef.current = soundOn
  onResultRef.current = onResult

  const nextRound = () => {
    hoopRef.current = randomHoop(hoopRef.current)
    ballRef.current = startBall()
    resolvedRef.current = false
  }

  useEffect(() => {
    hoopRef.current = randomHoop()
    ballRef.current = startBall()
    chargingRef.current = false
    chargeRef.current = 0
    chargeStartRef.current = 0
    aimRef.current = { x: W / 2, y: H - 120 }
    resolvedRef.current = false
  }, [resetToken])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0

    const loop = () => {
      const ball = ballRef.current
      const hoop = hoopRef.current

      if (chargingRef.current && !ball.active) {
        const elapsed = performance.now() - chargeStartRef.current
        chargeRef.current = Math.min(1, elapsed / CHARGE_FULL_MS)
      }

      if (ball.active) {
        const { ball: next, result, rimHit, floorHit } = stepBall(ball, hoop)
        ballRef.current = next

        if (rimHit && soundRef.current) playRimSound()
        if (floorHit && Math.abs(next.vy) > 0.8 && soundRef.current) playBounceSound()

        if (result !== 'playing' && !resolvedRef.current) {
          resolvedRef.current = true
          if (result === 'swish' && soundRef.current) playSwishSound()
          onResultRef.current(result)
          window.setTimeout(() => {
            nextRound()
          }, result === 'swish' ? 700 : 500)
        }
      }

      drawScene(
        ctx,
        ballRef.current,
        hoopRef.current,
        chargingRef.current,
        chargeRef.current,
        aimRef.current.x,
        aimRef.current.y,
      )
      raf = window.requestAnimationFrame(loop)
    }

    raf = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const canCharge = () => !ballRef.current.active && !resolvedRef.current

    const onDown = (clientX: number, clientY: number) => {
      if (!canCharge()) return
      const p = canvasPoint(canvas, clientX, clientY)
      if (p.y < BAR_Y + BAR_H + 20) return
      chargingRef.current = true
      chargeRef.current = 0
      chargeStartRef.current = performance.now()
      aimRef.current = p
    }

    const onMove = (clientX: number, clientY: number) => {
      if (!chargingRef.current) return
      const p = canvasPoint(canvas, clientX, clientY)
      aimRef.current = {
        x: p.x,
        y: Math.min(p.y, ballRef.current.y - 16),
      }
    }

    const onUp = () => {
      if (!chargingRef.current) return
      const b = ballRef.current
      const charge = chargeRef.current
      const { x: aimX, y: aimY } = aimRef.current
      const vel = velocityFromCharge(b, Math.max(charge, 0.12), aimX, aimY)
      ballRef.current = { ...b, vx: vel.x, vy: vel.y, active: true }
      chargingRef.current = false
      chargeRef.current = 0
      if (soundRef.current) playShootSound()
    }

    const md = (e: MouseEvent) => onDown(e.clientX, e.clientY)
    const mm = (e: MouseEvent) => onMove(e.clientX, e.clientY)
    const mu = () => onUp()
    const ts = (e: TouchEvent) => {
      if (e.touches[0]) onDown(e.touches[0].clientX, e.touches[0].clientY)
    }
    const tm = (e: TouchEvent) => {
      e.preventDefault()
      if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY)
    }
    const te = () => onUp()

    canvas.addEventListener('mousedown', md)
    window.addEventListener('mousemove', mm)
    window.addEventListener('mouseup', mu)
    canvas.addEventListener('touchstart', ts, { passive: true })
    canvas.addEventListener('touchmove', tm, { passive: false })
    window.addEventListener('touchend', te)

    return () => {
      canvas.removeEventListener('mousedown', md)
      window.removeEventListener('mousemove', mm)
      window.removeEventListener('mouseup', mu)
      canvas.removeEventListener('touchstart', ts)
      canvas.removeEventListener('touchmove', tm)
      window.removeEventListener('touchend', te)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="court-canvas"
      width={W}
      height={H}
      aria-label="basketball court — hold to charge power, release to shoot"
    />
  )
}
