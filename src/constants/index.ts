// 常量定义

// 订单状态
export const ORDER_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded'
} as const

// 取货时段
export const PICKUP_PERIOD = {
  MORNING: 'morning',
  AFTERNOON: 'afternoon',
  EVENING: 'evening'
} as const

// 优惠券类型
export const COUPON_TYPE = {
  FIXED: 'fixed',
  PERCENT: 'percent',
  GIFT: 'gift'
} as const

// 会员等级
export const MEMBER_LEVEL = {
  NORMAL: 0,
  SILVER: 1,
  GOLD: 2,
  BLACK: 3
} as const

// 库存状态阈值
export const STOCK_THRESHOLD = {
  LOW: 5, // 库存紧张阈值
  EMPTY: 0 // 售罄阈值
} as const

// 订单超时时间（毫秒）
export const ORDER_TIMEOUT = 30 * 60 * 1000 // 30分钟

// 页面路径 - 用户端
export const PAGE_PATH = {
  INDEX: '/pages/index/index',
  CART: '/pages/cart/index',
  ORDER_LIST: '/pages/order/index',
  MY: '/pages/my/index',
  PRODUCT_DETAIL: '/pages/product/detail',
  ORDER_CONFIRM: '/pages/order/confirm',
  ORDER_RESULT: '/pages/order/result',
  ORDER_DETAIL: '/pages/order/detail'
} as const

// 页面路径 - 商家端 (分包)
export const ADMIN_PAGE_PATH = {
  DASHBOARD: '/pages/admin/dashboard/index',
  ORDER: '/pages/admin/order/index',
  PRODUCT: '/pages/admin/product/index',
  STOCK: '/pages/admin/stock/index',
  MARKETING: '/pages/admin/marketing/index',
  STATS: '/pages/admin/stats/index',
  MY: '/pages/admin/my/index'
} as const

// 存储键名
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER_INFO: 'userInfo',
  CART: 'cart'
} as const
