/**
 * 应用配置
 * 统一管理环境变量和应用配置
 */

// 环境判断
export const isDev = import.meta.env.DEV
export const isProd = import.meta.env.PROD

// 应用配置
export const config = {
  /** 应用标题 */
  appTitle: import.meta.env.VITE_APP_TITLE || '私房甜品',

  /** API 基础路径 */
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '',

  /** 云开发环境 ID */
  cloudEnvId: import.meta.env.VITE_CLOUD_ENV_ID || '',

  /** 是否启用 Mock */
  enableMock: import.meta.env.VITE_ENABLE_MOCK === 'true',

  /** 订单超时时间（分钟） */
  orderTimeoutMinutes: 30,

  /** 最大购物车数量 */
  maxCartItems: 99,

  /** 每日取货时段 */
  pickupPeriods: [
    { key: 'morning', label: '上午', time: '9:00-12:00' },
    { key: 'afternoon', label: '下午', time: '14:00-18:00' },
    { key: 'evening', label: '晚间', time: '18:00-20:00' }
  ]
} as const

export default config
