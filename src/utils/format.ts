/**
 * 格式化工具函数
 * 统一处理数字、价格、日期等格式化
 */

/**
 * 格式化大数字（万级别缩写）
 * @param num 数字
 * @returns 格式化后的字符串，如 "1.2w"
 * @example formatNumber(12500) => "1.3w"
 * @example formatNumber(1500) => "1,500"
 */
export function formatNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num.toLocaleString()
}

/**
 * 格式化价格（分转元）
 * @param cents 价格（分）
 * @param decimals 小数位数，默认2位
 * @returns 格式化后的价格字符串
 * @example formatPrice(12500) => "125.00"
 * @example formatPrice(12500, 0) => "125"
 */
export function formatPrice(cents: number, decimals = 2): string {
  return (cents / 100).toFixed(decimals)
}

/**
 * 格式化价格（带货币符号）
 * @param cents 价格（分）
 * @param decimals 小数位数，默认2位
 * @returns 格式化后的价格字符串，如 "¥125.00"
 */
export function formatPriceWithSymbol(cents: number, decimals = 2): string {
  return `¥${formatPrice(cents, decimals)}`
}

/**
 * 格式化日期
 * @param date 日期字符串或Date对象
 * @param format 格式，默认 'YYYY-MM-DD'
 * @returns 格式化后的日期字符串
 */
export function formatDate(date: string | Date, format = 'YYYY-MM-DD'): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

/**
 * 格式化相对时间
 * @param date 日期字符串或Date对象
 * @returns 相对时间描述，如 "刚刚"、"5分钟前"
 */
export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diff = now.getTime() - d.getTime()

  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour

  if (diff < minute) {
    return '刚刚'
  } else if (diff < hour) {
    return Math.floor(diff / minute) + '分钟前'
  } else if (diff < day) {
    return Math.floor(diff / hour) + '小时前'
  } else if (diff < 7 * day) {
    return Math.floor(diff / day) + '天前'
  } else {
    return formatDate(d)
  }
}

/**
 * 格式化手机号（隐藏中间4位）
 * @param phone 手机号
 * @returns 格式化后的手机号，如 "138****8888"
 */
export function formatPhone(phone: string): string {
  if (!phone || phone.length !== 11) return phone
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

/**
 * 格式化订单号（每4位加空格）
 * @param orderNo 订单号
 * @returns 格式化后的订单号
 */
export function formatOrderNo(orderNo: string): string {
  return orderNo.replace(/(.{4})/g, '$1 ').trim()
}
