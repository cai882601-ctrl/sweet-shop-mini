import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface CartItem {
  productId: string
  name: string
  image: string
  price: number
  quantity: number
  pickupDate: string
  pickupPeriod: string
}

export const useCartStore = defineStore('cart', () => {
  // 购物车商品列表
  const items = ref<CartItem[]>([])

  // 购物车商品数量
  const totalCount = computed(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  // 购物车总金额
  const totalAmount = computed(() => {
    return items.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  })

  // 添加商品到购物车
  function addItem(item: CartItem) {
    const existIndex = items.value.findIndex(
      i =>
        i.productId === item.productId &&
        i.pickupDate === item.pickupDate &&
        i.pickupPeriod === item.pickupPeriod
    )

    if (existIndex > -1) {
      items.value[existIndex].quantity += item.quantity
    } else {
      items.value.push({ ...item })
    }
  }

  // 更新商品数量
  function updateQuantity(productId: string, quantity: number) {
    const item = items.value.find(i => i.productId === productId)
    if (item) {
      item.quantity = quantity
    }
  }

  // 移除商品
  function removeItem(productId: string) {
    const index = items.value.findIndex(i => i.productId === productId)
    if (index > -1) {
      items.value.splice(index, 1)
    }
  }

  // 清空购物车
  function clearCart() {
    items.value = []
  }

  return {
    items,
    totalCount,
    totalAmount,
    addItem,
    updateQuantity,
    removeItem,
    clearCart
  }
})
