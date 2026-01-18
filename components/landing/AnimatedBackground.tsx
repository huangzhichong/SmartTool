'use client'

import { useEffect, useRef } from 'react'

export default function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let time = 0

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    const drawGrid = () => {
      const width = canvas.width
      const height = canvas.height

      // 清除画布
      ctx.fillStyle = '#0F172A'
      ctx.fillRect(0, 0, width, height)

      // 绘制渐变背景
      const gradient = ctx.createLinearGradient(0, 0, width, height)
      gradient.addColorStop(0, '#0F172A')
      gradient.addColorStop(0.5, '#1E1B4B')
      gradient.addColorStop(1, '#0F172A')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, width, height)

      // 绘制网格线条
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.1)'
      ctx.lineWidth = 1

      const gridSize = 50
      const offset = (time * 0.5) % gridSize

      // 垂直线
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
        ctx.stroke()
      }

      // 水平线（带移动效果）
      for (let y = offset - gridSize; y < height; y += gridSize) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      }

      // 绘制漂浮的几何图形
      drawFloatingShapes(width, height)
    }

    const floatingShapes = [
      { x: 0.2, y: 0.3, size: 100, speed: 0.3, rotation: 0 },
      { x: 0.7, y: 0.2, size: 80, speed: 0.4, rotation: Math.PI / 4 },
      { x: 0.5, y: 0.7, size: 120, speed: 0.2, rotation: Math.PI / 3 },
      { x: 0.8, y: 0.6, size: 60, speed: 0.5, rotation: Math.PI / 6 },
    ]

    const drawFloatingShapes = (width: number, height: number) => {
      floatingShapes.forEach((shape, index) => {
        const x = (shape.x * width + Math.sin(time * shape.speed + index) * 50) % width
        const y = (shape.y * height + Math.cos(time * shape.speed + index) * 30) % height

        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(shape.rotation + time * 0.1)

        // 绘制发光效果
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, shape.size)
        gradient.addColorStop(0, 'rgba(59, 130, 246, 0.3)')
        gradient.addColorStop(0.5, 'rgba(139, 92, 246, 0.1)')
        gradient.addColorStop(1, 'rgba(236, 72, 153, 0)')
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(0, 0, shape.size, 0, Math.PI * 2)
        ctx.fill()

        // 绘制六边形
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)'
        ctx.lineWidth = 2
        ctx.beginPath()
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI / 3) * i
          const sx = Math.cos(angle) * (shape.size * 0.6)
          const sy = Math.sin(angle) * (shape.size * 0.6)
          if (i === 0) {
            ctx.moveTo(sx, sy)
          } else {
            ctx.lineTo(sx, sy)
          }
        }
        ctx.closePath()
        ctx.stroke()

        ctx.restore()
      })
    }

    const animate = () => {
      time += 1
      drawGrid()
      animationId = requestAnimationFrame(animate)
    }

    // 初始化
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    animate()

    // 清理
    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10"
      style={{ width: '100%', height: '100%' }}
    />
  )
}
