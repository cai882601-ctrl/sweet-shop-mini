<template>
  <view class="page">
    <!-- 顶部导航 -->
    <view class="header">
      <view class="header__content">
        <text class="title">购物车</text>
        <text class="manage-btn" @tap="toggleEditMode">
          {{ isEditMode ? '完成' : '管理' }}
        </text>
      </view>
    </view>

    <!-- 有商品时 -->
    <template v-if="cartItems.length > 0 || invalidItems.length > 0">
      <!-- 取货日期选择 -->
      <view class="date-bar" @tap="showDatePicker">
        <text class="date-icon">📅</text>
        <text class="date-text">{{ pickupDateDisplay }}</text>
        <text class="date-arrow">▼</text>
      </view>

      <!-- 商品列表 -->
      <view v-if="cartItems.length > 0" class="cart-list">
        <view
          v-for="item in cartItems"
          :key="item.id"
          class="cart-item"
          :class="{ disabled: item.stock === 0 }"
        >
          <!-- 滑动删除 -->
          <view class="cart-item__wrapper">
            <view class="cart-item__main">
              <!-- 选择框 -->
              <view
                class="checkbox"
                :class="{ checked: item.selected, disabled: item.stock === 0 }"
                @tap="toggleSelect(item)"
              >
                <text v-if="item.selected">✓</text>
              </view>

              <!-- 商品图片 -->
              <image class="product-image" :src="item.image" mode="aspectFill" />

              <!-- 商品信息 -->
              <view class="product-info">
                <text class="product-name">{{ item.name }}</text>
                <view class="product-meta">
                  <SsPrice :value="item.price" size="small" />
                  <text class="stock-text" :class="getStockClass(item)">
                    {{ getStockText(item) }}
                  </text>
                </view>

                <!-- 数量控制 -->
                <view v-if="item.stock > 0 && !isEditMode" class="quantity-control">
                  <view
                    class="qty-btn minus"
                    :class="{ disabled: item.quantity <= 1 }"
                    @tap="decreaseQuantity(item)"
                  >
                    <text>-</text>
                  </view>
                  <text class="qty-num">{{ item.quantity }}</text>
                  <view
                    class="qty-btn plus"
                    :class="{ disabled: item.quantity >= item.stock || item.quantity >= 10 }"
                    @tap="increaseQuantity(item)"
                  >
                    <text>+</text>
                  </view>
                </view>

                <!-- 售罄提示 -->
                <view v-if="item.stock === 0" class="soldout-tag">
                  <text>已售罄</text>
                </view>
              </view>
            </view>

            <!-- 删除按钮（编辑模式或滑动显示） -->
            <view class="delete-btn" @tap="deleteItem(item)">
              <text>删除</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 失效商品区 -->
      <view v-if="invalidItems.length > 0" class="invalid-section">
        <view class="invalid-header" @tap="toggleInvalidExpand">
          <text class="invalid-title">失效商品 ({{ invalidItems.length }})</text>
          <text class="invalid-arrow">{{ invalidExpanded ? '▲' : '▼' }}</text>
          <text class="clear-btn" @tap.stop="clearInvalidItems">清空</text>
        </view>
        <view v-if="invalidExpanded" class="invalid-list">
          <view v-for="item in invalidItems" :key="item.id" class="invalid-item">
            <image class="product-image" :src="item.image" mode="aspectFill" />
            <view class="product-info">
              <text class="product-name">{{ item.name }}</text>
              <text class="invalid-reason">{{ item.reason }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 底部结算栏 -->
      <view class="bottom-bar">
        <!-- 左侧：全选 -->
        <view class="bottom-bar__left">
          <view class="select-all" @tap="toggleSelectAll">
            <view class="checkbox" :class="{ checked: isAllSelected }">
              <text v-if="isAllSelected">✓</text>
            </view>
            <text class="select-text">全选</text>
          </view>
        </view>

        <!-- 中间：合计金额（仅正常模式显示） -->
        <view class="bottom-bar__center">
          <template v-if="!isEditMode">
            <text class="total-label">合计:</text>
            <SsPrice :value="totalAmount" size="medium" />
            <text v-if="savedAmount > 0" class="saved-text">
              已省¥{{ (savedAmount / 100).toFixed(2) }}
            </text>
          </template>
        </view>

        <!-- 右侧：操作按钮 -->
        <view class="bottom-bar__right">
          <SsButton
            v-if="!isEditMode"
            type="primary"
            size="medium"
            :disabled="selectedCount === 0"
            @click="goCheckout"
          >
            去结算({{ selectedCount }})
          </SsButton>
          <SsButton
            v-else
            type="warn"
            size="medium"
            :disabled="selectedCount === 0"
            @click="deleteSelected"
          >
            删除选中({{ selectedCount }})
          </SsButton>
        </view>
      </view>
    </template>

    <!-- 空购物车 -->
    <view v-else class="empty-wrapper">
      <SsEmpty
        type="cart"
        hint="快去挑选喜欢的甜品吧"
        :show-action="true"
        action-text="去逛逛"
        @action="goHome"
      />
    </view>

    <!-- 自定义TabBar -->
    <TabBar current="/pages/cart/index" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import SsPrice from '@/components/common/Price/index.vue'
import SsButton from '@/components/common/Button/index.vue'
import SsEmpty from '@/components/common/Empty/index.vue'
import TabBar from '@/components/common/TabBar/index.vue'

interface CartItem {
  id: string
  productId: string
  name: string
  image: string
  price: number
  originalPrice?: number
  quantity: number
  stock: number
  selected: boolean
}

interface InvalidItem {
  id: string
  name: string
  image: string
  reason: string
}

// 编辑模式
const isEditMode = ref(false)

// 取货日期
const pickupDate = ref('tomorrow')
const pickupDateDisplay = computed(() => {
  const date = new Date()
  date.setDate(date.getDate() + (pickupDate.value === 'tomorrow' ? 1 : 2))
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${date.getMonth() + 1}月${date.getDate()}日 (${weekdays[date.getDay()]})`
})

// 失效商品展开状态
const invalidExpanded = ref(false)

// Mock 购物车数据
const cartItems = ref<CartItem[]>([
  {
    id: '1',
    productId: 'p1',
    name: '法式拿破仑 千层酥皮配香草卡仕达',
    image: 'https://picsum.photos/200/200?random=30',
    price: 3800,
    originalPrice: 4500,
    quantity: 1,
    stock: 5,
    selected: true
  },
  {
    id: '2',
    productId: 'p2',
    name: '葡式蛋挞 经典原味 (6个装)',
    image: 'https://picsum.photos/200/200?random=31',
    price: 4800,
    quantity: 2,
    stock: 12,
    selected: true
  },
  {
    id: '3',
    productId: 'p3',
    name: '原味可颂 法式黄油香',
    image: 'https://picsum.photos/200/200?random=32',
    price: 1500,
    quantity: 1,
    stock: 0,
    selected: false
  },
  {
    id: '4',
    productId: 'p4',
    name: '巧克力熔岩蛋挞',
    image: 'https://picsum.photos/200/200?random=33',
    price: 1000,
    quantity: 3,
    stock: 3,
    selected: true
  }
])

// Mock 失效商品
const invalidItems = ref<InvalidItem[]>([
  {
    id: 'inv1',
    name: '限定草莓千层',
    image: 'https://picsum.photos/200/200?random=40',
    reason: '商品已下架'
  }
])

// 可选商品（排除售罄）
const selectableItems = computed(() => cartItems.value.filter(item => item.stock > 0))

// 是否全选
const isAllSelected = computed(() => {
  if (selectableItems.value.length === 0) return false
  return selectableItems.value.every(item => item.selected)
})

// 选中数量
const selectedCount = computed(() => {
  return cartItems.value.filter(item => item.selected && item.stock > 0).length
})

// 总金额
const totalAmount = computed(() => {
  return cartItems.value
    .filter(item => item.selected && item.stock > 0)
    .reduce((sum, item) => sum + item.price * item.quantity, 0)
})

// 已省金额
const savedAmount = computed(() => {
  return cartItems.value
    .filter(item => item.selected && item.stock > 0 && item.originalPrice)
    .reduce((sum, item) => sum + (item.originalPrice! - item.price) * item.quantity, 0)
})

// 获取库存文字
function getStockText(item: CartItem) {
  if (item.stock === 0) return '已售罄'
  if (item.stock <= 5) return `仅剩${item.stock}份`
  return `剩${item.stock}份`
}

// 获取库存样式
function getStockClass(item: CartItem) {
  if (item.stock === 0) return 'stock--empty'
  if (item.stock <= 5) return 'stock--low'
  return ''
}

// 切换编辑模式
function toggleEditMode() {
  isEditMode.value = !isEditMode.value
}

// 显示日期选择
function showDatePicker() {
  uni.showActionSheet({
    itemList: ['明天取货', '后天取货'],
    success: res => {
      pickupDate.value = res.tapIndex === 0 ? 'tomorrow' : 'dayAfter'
    }
  })
}

// 切换选中
function toggleSelect(item: CartItem) {
  if (item.stock === 0) return
  item.selected = !item.selected
}

// 全选/取消全选
function toggleSelectAll() {
  const newValue = !isAllSelected.value
  selectableItems.value.forEach(item => {
    item.selected = newValue
  })
}

// 增加数量
function increaseQuantity(item: CartItem) {
  if (item.quantity < item.stock && item.quantity < 10) {
    item.quantity++
  }
}

// 减少数量
function decreaseQuantity(item: CartItem) {
  if (item.quantity > 1) {
    item.quantity--
  }
}

// 删除单个商品
function deleteItem(item: CartItem) {
  uni.showModal({
    title: '提示',
    content: '确定删除该商品吗？',
    success: res => {
      if (res.confirm) {
        const index = cartItems.value.findIndex(i => i.id === item.id)
        if (index > -1) {
          cartItems.value.splice(index, 1)
          uni.showToast({ title: '已删除', icon: 'success' })
        }
      }
    }
  })
}

// 删除选中商品
function deleteSelected() {
  const selectedIds = cartItems.value.filter(item => item.selected).map(item => item.id)

  if (selectedIds.length === 0) return

  uni.showModal({
    title: '提示',
    content: `确定删除选中的 ${selectedIds.length} 个商品吗？`,
    success: res => {
      if (res.confirm) {
        cartItems.value = cartItems.value.filter(item => !selectedIds.includes(item.id))
        uni.showToast({ title: '已删除', icon: 'success' })
        isEditMode.value = false
      }
    }
  })
}

// 展开/收起失效商品
function toggleInvalidExpand() {
  invalidExpanded.value = !invalidExpanded.value
}

// 清空失效商品
function clearInvalidItems() {
  uni.showModal({
    title: '提示',
    content: '确定清空所有失效商品吗？',
    success: res => {
      if (res.confirm) {
        invalidItems.value = []
        uni.showToast({ title: '已清空', icon: 'success' })
      }
    }
  })
}

// 去结算
function goCheckout() {
  if (selectedCount.value === 0) return

  // 检查是否有售罄商品被选中
  const hasSoldOut = cartItems.value.some(item => item.selected && item.stock === 0)
  if (hasSoldOut) {
    uni.showToast({ title: '请先移除售罄商品', icon: 'none' })
    return
  }

  // 跳转确认订单页
  uni.navigateTo({ url: '/pages/order/confirm' })
}

// 去首页
function goHome() {
  uni.switchTab({ url: '/pages/index/index' })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: $ss-bg-color;
  padding-bottom: calc(240rpx + env(safe-area-inset-bottom));
}

// 顶部导航 - 温暖渐变背景
.header {
  background: linear-gradient(180deg, $ss-bg-cream 0%, $ss-bg-color 100%);
  padding-top: env(safe-area-inset-top);

  &__content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 32rpx;
  }

  .title {
    font-size: 40rpx;
    font-weight: 600;
    color: $ss-accent-color;
  }

  .manage-btn {
    font-size: $ss-font-base;
    color: $ss-primary-color;
    padding: 8rpx 24rpx;
    background-color: rgba(196, 164, 107, 0.15);
    border-radius: $ss-radius-full;
  }
}

// 日期选择栏 - 卡片式设计
.date-bar {
  display: flex;
  align-items: center;
  margin: 24rpx 32rpx;
  padding: 24rpx 28rpx;
  background: linear-gradient(135deg, $ss-bg-cream 0%, $ss-primary-light 100%);
  border-radius: $ss-radius-lg;
  box-shadow: $ss-shadow-sm;

  .date-icon {
    font-size: 36rpx;
    margin-right: 16rpx;
  }

  .date-text {
    flex: 1;
    font-size: $ss-font-md;
    font-weight: 500;
    color: $ss-accent-color;
  }

  .date-arrow {
    font-size: 24rpx;
    color: $ss-primary-color;
    padding: 8rpx 16rpx;
    background-color: rgba(255, 255, 255, 0.6);
    border-radius: $ss-radius-base;
  }
}

// 购物车列表
.cart-list {
  padding: 0 32rpx;
}

// 商品卡片 - 奶油色背景、大圆角、柔和阴影
.cart-item {
  margin-bottom: 24rpx;
  border-radius: $ss-radius-lg;
  overflow: hidden;
  box-shadow: $ss-shadow-base;
  transition: all 0.3s ease;

  &:active {
    transform: scale(0.995);
  }

  &.disabled {
    opacity: 0.6;
  }

  &__wrapper {
    display: flex;
    background-color: $ss-bg-white;
  }

  &__main {
    flex: 1;
    display: flex;
    padding: 24rpx;
    background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  }

  .checkbox {
    width: 48rpx;
    height: 48rpx;
    border: 3rpx solid $ss-border-color;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 20rpx;
    flex-shrink: 0;
    margin-top: 16rpx;
    transition: all 0.2s ease;

    text {
      color: $ss-text-white;
      font-size: 26rpx;
      font-weight: 600;
    }

    &.checked {
      background: $ss-gradient-primary;
      border-color: $ss-primary-color;
      box-shadow: 0 4rpx 12rpx rgba(196, 164, 107, 0.4);
    }

    &.disabled {
      border-color: $ss-border-light;
      background-color: $ss-border-light;
    }
  }

  .product-image {
    width: 180rpx;
    height: 180rpx;
    border-radius: $ss-radius-md;
    flex-shrink: 0;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
  }

  .product-info {
    flex: 1;
    margin-left: 24rpx;
    display: flex;
    flex-direction: column;

    .product-name {
      font-size: $ss-font-md;
      font-weight: 500;
      color: $ss-text-color;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
    }

    .product-meta {
      display: flex;
      align-items: center;
      margin-top: 16rpx;

      .stock-text {
        margin-left: 16rpx;
        font-size: $ss-font-xs;
        color: $ss-text-tertiary;
        padding: 4rpx 12rpx;
        background-color: rgba(0, 0, 0, 0.04);
        border-radius: $ss-radius-sm;

        &.stock--low {
          color: $ss-warning-color;
          background-color: rgba(250, 173, 20, 0.1);
        }

        &.stock--empty {
          color: $ss-text-placeholder;
        }
      }
    }

    // 数量控制 - 焦糖色风格
    .quantity-control {
      display: flex;
      align-items: center;
      margin-top: auto;
      padding-top: 16rpx;

      .qty-btn {
        width: 56rpx;
        height: 56rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: $ss-bg-cream;
        border-radius: $ss-radius-base;
        transition: all 0.2s ease;

        &:active {
          background-color: $ss-primary-light;
        }

        text {
          font-size: 36rpx;
          color: $ss-primary-color;
          font-weight: 500;
        }

        &.disabled {
          background-color: $ss-bg-color;
          text {
            color: $ss-text-placeholder;
          }
        }

        &.plus {
          background: $ss-gradient-primary;
          text {
            color: $ss-text-white;
          }

          &.disabled {
            background: $ss-bg-color;
            text {
              color: $ss-text-placeholder;
            }
          }
        }
      }

      .qty-num {
        min-width: 72rpx;
        text-align: center;
        font-size: $ss-font-lg;
        font-weight: 600;
        color: $ss-text-color;
      }
    }

    .soldout-tag {
      margin-top: auto;
      padding-top: 16rpx;

      text {
        font-size: $ss-font-sm;
        color: $ss-text-placeholder;
        background-color: $ss-bg-color;
        padding: 8rpx 20rpx;
        border-radius: $ss-radius-full;
      }
    }
  }

  // 删除按钮
  .delete-btn {
    width: 140rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%);

    text {
      color: $ss-text-white;
      font-size: $ss-font-base;
      font-weight: 500;
    }
  }
}

// 失效商品区 - 卡片化
.invalid-section {
  margin: 24rpx 32rpx;
  background-color: $ss-bg-white;
  border-radius: $ss-radius-lg;
  box-shadow: $ss-shadow-sm;
  overflow: hidden;

  .invalid-header {
    display: flex;
    align-items: center;
    padding: 28rpx;
    background-color: $ss-bg-cream;

    .invalid-title {
      font-size: $ss-font-base;
      font-weight: 500;
      color: $ss-text-secondary;
    }

    .invalid-arrow {
      margin-left: 8rpx;
      font-size: 20rpx;
      color: $ss-text-placeholder;
    }

    .clear-btn {
      margin-left: auto;
      font-size: $ss-font-sm;
      color: $ss-primary-color;
      padding: 8rpx 20rpx;
      background-color: rgba(196, 164, 107, 0.1);
      border-radius: $ss-radius-full;
    }
  }

  .invalid-list {
    padding: 20rpx 28rpx;
  }

  .invalid-item {
    display: flex;
    padding: 16rpx 0;
    opacity: 0.7;

    .product-image {
      width: 100rpx;
      height: 100rpx;
      border-radius: $ss-radius-md;
    }

    .product-info {
      flex: 1;
      margin-left: 20rpx;
      display: flex;
      flex-direction: column;
      justify-content: center;

      .product-name {
        font-size: $ss-font-sm;
        color: $ss-text-secondary;
      }

      .invalid-reason {
        font-size: $ss-font-xs;
        color: $ss-text-placeholder;
        margin-top: 8rpx;
      }
    }
  }
}

// 底部结算栏 - 优化样式
.bottom-bar {
  position: fixed;
  bottom: calc(50px + env(safe-area-inset-bottom));
  left: 0;
  right: 0;
  height: 120rpx;
  display: flex;
  align-items: center;
  padding: 0 32rpx;
  background-color: $ss-bg-white;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
  z-index: 100;

  &__left {
    flex-shrink: 0;
  }

  &__center {
    flex: 1;
    display: flex;
    align-items: baseline;
    justify-content: flex-end;
    padding: 0 24rpx;

    .total-label {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
      margin-right: 8rpx;
    }

    .saved-text {
      font-size: $ss-font-xs;
      color: #52c41a;
      margin-left: 12rpx;
      padding: 4rpx 12rpx;
      background-color: rgba(82, 196, 26, 0.1);
      border-radius: $ss-radius-sm;
    }
  }

  &__right {
    flex-shrink: 0;
  }

  .select-all {
    display: flex;
    align-items: center;

    .checkbox {
      width: 44rpx;
      height: 44rpx;
      border: 3rpx solid $ss-border-color;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;

      text {
        color: $ss-text-white;
        font-size: 24rpx;
        font-weight: 600;
      }

      &.checked {
        background: $ss-gradient-primary;
        border-color: $ss-primary-color;
        box-shadow: 0 4rpx 12rpx rgba(196, 164, 107, 0.4);
      }
    }

    .select-text {
      margin-left: 16rpx;
      font-size: $ss-font-base;
      color: $ss-text-secondary;
    }
  }
}

// 空状态
.empty-wrapper {
  padding-top: 120rpx;
}
</style>
