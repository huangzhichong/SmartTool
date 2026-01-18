import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * 格式化金额：元 → 万元（保留一位小数）
 * @param amount - 金额（单位：元）
 * @returns 格式化后的字符串，例如："123.5万"
 */
export function formatAmountToTenThousand(amount: number | string): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount
  const tenThousand = numAmount / 10000
  return `${tenThousand.toFixed(1)}万`
}

/**
 * 格式化金额：带货币符号的万元
 * @param amount - 金额（单位：元）
 * @returns 格式化后的字符串，例如："¥123.5万"
 */
export function formatAmountWithSymbol(amount: number | string): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount
  return `¥${formatAmountToTenThousand(numAmount)}`
}
