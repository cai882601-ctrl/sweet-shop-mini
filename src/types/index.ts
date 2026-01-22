// 类型定义入口文件

// 用户相关
export interface UserInfo {
  openid: string
  nickname: string
  avatar: string
  phone: string
  memberLevel: number
  points: number
  totalSpent: number
  createdAt: string
}

// 商品相关
export interface Product {
  _id: string
  name: string
  description: string
  images: string[]
  price: number
  originalPrice?: number
  categoryId: string
  tags: string[]
  isOnSale: boolean
  sortOrder: number
}

// 购物车项
export interface CartItem {
  productId: string
  name: string
  image: string
  price: number
  quantity: number
  pickupDate: string
  pickupPeriod: string
}

// 订单相关
export interface Order {
  _id: string
  orderNo: string
  userId: string
  items: OrderItem[]
  totalAmount: number
  discountAmount: number
  actualAmount: number
  status: OrderStatus
  pickupDate: string
  pickupPeriod: string
  pickupCode: string
  remark?: string
  createdAt: string
  paidAt?: string
  completedAt?: string
}

export interface OrderItem {
  productId: string
  name: string
  image: string
  price: number
  quantity: number
}

export type OrderStatus = 'pending' | 'paid' | 'completed' | 'cancelled' | 'refunded'

// 优惠券相关
export interface Coupon {
  _id: string
  name: string
  type: 'fixed' | 'percent' | 'gift'
  value: number
  minAmount: number
  startTime: string
  endTime: string
}

// 取货时段
export type PickupPeriod = 'morning' | 'afternoon' | 'evening'

export const PickupPeriodMap: Record<PickupPeriod, string> = {
  morning: '上午 (9:00-12:00)',
  afternoon: '下午 (14:00-18:00)',
  evening: '晚间 (18:00-20:00)'
}

// 订单状态映射
export const OrderStatusMap: Record<OrderStatus, string> = {
  pending: '待付款',
  paid: '待取货',
  completed: '已完成',
  cancelled: '已取消',
  refunded: '已退款'
}

// 会员等级
export const MemberLevelMap: Record<number, string> = {
  0: '普通会员',
  1: '银卡会员',
  2: '金卡会员',
  3: '黑卡会员'
}
