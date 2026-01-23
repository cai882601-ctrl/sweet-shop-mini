/**
 * SVG 图标库
 * 所有图标统一使用 24x24 viewBox
 */

export interface IconData {
  viewBox: string
  path: string
}

export const icons: Record<string, IconData> = {
  // 首页 - 小房子
  home: {
    viewBox: '0 0 24 24',
    path: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6'
  },

  // 购物车 - 购物袋
  cart: {
    viewBox: '0 0 24 24',
    path: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z'
  },

  // 订单 - 文件清单
  order: {
    viewBox: '0 0 24 24',
    path: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01'
  },

  // 我的 - 用户头像
  profile: {
    viewBox: '0 0 24 24',
    path: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
  }
}

export type IconName = keyof typeof icons
