/**
 * 品牌资产索引
 * Brand Assets Index
 */

export const BrandAssets = {
  // 大象吉祥物
  mascot: '/static/images/brand/elephant-mascot.png',

  // 大象厨房场景
  kitchenScene: '/static/images/brand/elephant-kitchen-scene.png',

  // 大象表情包
  emotions: '/static/images/brand/elephant-emotions.png'
} as const

export type BrandAssetKey = keyof typeof BrandAssets
