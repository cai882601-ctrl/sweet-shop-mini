<template>
  <view class="page">
    <!-- 顶部区域 -->
    <view class="header">
      <view class="header__content">
        <view class="shop-info">
          <text class="shop-name">石狮·私房甜品</text>
          <view class="shop-status">
            <view class="status-dot" :class="{ open: isOpen }"></view>
            <text class="status-text">{{ isOpen ? '营业中' : '休息中' }}</text>
          </view>
        </view>
        <view class="scan-btn" @tap="handleScan">
          <text class="scan-icon">📷</text>
          <text class="scan-text">扫码核销</text>
        </view>
      </view>
    </view>

    <!-- 今日数据卡片 -->
    <view class="data-card">
      <view class="data-grid">
        <view class="data-item" @tap="goOrderList">
          <text class="data-label">今日订单</text>
          <text class="data-value">{{ todayData.orderCount }}</text>
          <view class="data-compare" :class="{ up: todayData.orderCompare > 0 }">
            <text>{{ todayData.orderCompare > 0 ? '↑' : '↓' }}</text>
            <text>{{ Math.abs(todayData.orderCompare) }}%</text>
          </view>
        </view>
        <view class="data-item" @tap="goStats">
          <text class="data-label">今日销售额</text>
          <text class="data-value">¥{{ formatAmount(todayData.salesAmount) }}</text>
          <view class="data-compare" :class="{ up: todayData.salesCompare > 0 }">
            <text>{{ todayData.salesCompare > 0 ? '↑' : '↓' }}</text>
            <text>{{ Math.abs(todayData.salesCompare) }}%</text>
          </view>
        </view>
        <view class="data-item highlight" @tap="goOrderList('paid')">
          <text class="data-label">待取货</text>
          <text class="data-value">{{ todayData.pendingPickup }}</text>
        </view>
        <view class="data-item">
          <text class="data-label">新增用户</text>
          <text class="data-value">{{ todayData.newUsers }}</text>
        </view>
      </view>
    </view>

    <!-- 待办事项 -->
    <view v-if="todoList.length > 0" class="section-card">
      <view class="section-header">
        <text class="section-icon">🔔</text>
        <text class="section-title">待处理订单</text>
      </view>
      <view class="todo-list">
        <view v-for="item in todoList" :key="item.type" class="todo-item" @tap="handleTodo(item)">
          <text class="todo-dot">·</text>
          <text class="todo-text">{{ item.text }}</text>
          <text class="todo-arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 库存预警 -->
    <view v-if="lowStockItems.length > 0" class="section-card">
      <view class="section-header">
        <text class="section-icon">⚠️</text>
        <text class="section-title">库存预警</text>
      </view>
      <view class="alert-list">
        <view
          v-for="item in lowStockItems"
          :key="item.productId"
          class="alert-item"
          @tap="goStockSetting(item)"
        >
          <text class="alert-dot">·</text>
          <text class="alert-text">{{ item.productName }} 明日剩{{ item.stock }}份</text>
          <text class="alert-arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 快捷入口 -->
    <view class="section-card">
      <view class="section-header">
        <text class="section-icon">⚡</text>
        <text class="section-title">快捷入口</text>
      </view>
      <view class="quick-grid">
        <view
          v-for="entry in quickEntries"
          :key="entry.name"
          class="quick-item"
          @tap="handleQuickEntry(entry)"
        >
          <view class="quick-icon-wrapper">
            <text class="quick-icon">{{ entry.icon }}</text>
          </view>
          <text class="quick-label">{{ entry.label }}</text>
        </view>
      </view>
    </view>

    <!-- 底部占位 -->
    <view class="bottom-placeholder"></view>

    <!-- 自定义TabBar -->
    <AdminTabBar current="/pages/admin/dashboard/index" />
  </view>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import AdminTabBar from '@/components/AdminTabBar.vue'

// 营业状态
const isOpen = true

// 今日数据
const todayData = reactive({
  orderCount: 28,
  salesAmount: 368000, // 分为单位
  pendingPickup: 15,
  newUsers: 8,
  orderCompare: 12,
  salesCompare: 18
})

// 待办事项
const todoList = reactive([
  { type: 'pending_timeout', text: '3笔订单待付款超时', count: 3 },
  { type: 'pending_pickup', text: '15笔订单待取货', count: 15 },
  { type: 'cancel_request', text: '2笔订单申请取消', count: 2 }
])

// 库存预警
const lowStockItems = reactive([
  { productId: '1', productName: '原味拿破仑', stock: 3 },
  { productId: '2', productName: '葡式蛋挞', stock: 5 }
])

// 快捷入口
const quickEntries = [
  { name: 'order', icon: '📋', label: '订单管理', path: '/pages/admin/order/index' },
  { name: 'stock', icon: '📦', label: '库存设置', path: '/pages/admin/stock/index' },
  { name: 'product', icon: '🛍️', label: '商品管理', path: '/pages/admin/product/index' },
  { name: 'coupon', icon: '🎫', label: '优惠券', path: '/pages/admin/marketing/index' },
  { name: 'stats', icon: '📊', label: '数据统计', path: '/pages/admin/stats/index' },
  { name: 'settings', icon: '⚙️', label: '设置', path: '/pages/admin/my/index' }
]

// 格式化金额
function formatAmount(amount: number): string {
  return (amount / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

// 扫码核销
function handleScan() {
  uni.scanCode({
    onlyFromCamera: true,
    scanType: ['qrCode', 'barCode'],
    success: res => {
      const pickupCode = res.result
      // TODO: 调用核销API验证取货码
      uni.showModal({
        title: '核销确认',
        content: `取货码：${pickupCode}\n\n确认核销该订单吗？`,
        success: modalRes => {
          if (modalRes.confirm) {
            // TODO: 调用核销API
            uni.showToast({
              title: '核销成功',
              icon: 'success'
            })
          }
        }
      })
    },
    fail: err => {
      if (err.errMsg !== 'scanCode:fail cancel') {
        uni.showToast({
          title: '扫码失败',
          icon: 'none'
        })
      }
    }
  })
}

// 跳转订单列表
function goOrderList(status?: string) {
  const url = status ? `/pages/admin/order/index?status=${status}` : '/pages/admin/order/index'
  uni.navigateTo({ url })
}

// 跳转统计页
function goStats() {
  uni.navigateTo({ url: '/pages/admin/stats/index' })
}

// 处理待办
function handleTodo(item: { type: string }) {
  switch (item.type) {
    case 'pending_timeout':
      uni.navigateTo({ url: '/pages/admin/order/index?status=pending' })
      break
    case 'pending_pickup':
      uni.navigateTo({ url: '/pages/admin/order/index?status=paid' })
      break
    case 'cancel_request':
      uni.navigateTo({ url: '/pages/admin/order/index?status=cancel_request' })
      break
  }
}

// 跳转库存设置
function goStockSetting(item: { productId: string }) {
  uni.navigateTo({ url: `/pages/admin/stock/index?productId=${item.productId}` })
}

// 快捷入口点击
function handleQuickEntry(entry: { path: string }) {
  uni.navigateTo({ url: entry.path })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: $ss-bg-color;
}

// 顶部区域
.header {
  background: $ss-gradient-primary;
  padding-top: env(safe-area-inset-top);
  padding-bottom: 60rpx;

  &__content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 32rpx;
  }

  .shop-info {
    .shop-name {
      font-size: 40rpx;
      font-weight: 600;
      color: $ss-text-white;
      text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
    }

    .shop-status {
      display: flex;
      align-items: center;
      margin-top: 16rpx;

      .status-dot {
        width: 16rpx;
        height: 16rpx;
        border-radius: 50%;
        background-color: rgba(255, 255, 255, 0.5);
        margin-right: 10rpx;
        box-shadow: 0 0 8rpx rgba(255, 255, 255, 0.3);

        &.open {
          background-color: #6b8e5b;
          box-shadow: 0 0 12rpx rgba(107, 142, 91, 0.5);
        }
      }

      .status-text {
        font-size: 26rpx;
        color: rgba(255, 255, 255, 0.9);
      }
    }
  }

  .scan-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(10rpx);
    padding: 24rpx 36rpx;
    border-radius: $ss-radius-lg;
    border: 1rpx solid rgba(255, 255, 255, 0.3);
    transition: all 0.2s ease;

    &:active {
      background: rgba(255, 255, 255, 0.3);
      transform: scale(0.98);
    }

    .scan-icon {
      font-size: 52rpx;
    }

    .scan-text {
      font-size: 24rpx;
      color: $ss-text-white;
      margin-top: 8rpx;
      font-weight: 500;
    }
  }
}

// 今日数据卡片
.data-card {
  margin: -40rpx 32rpx 24rpx;
  padding: 32rpx;
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  box-shadow: $ss-shadow-base;
  border: 1rpx solid rgba(196, 164, 107, 0.1);

  .data-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 32rpx;
  }

  .data-item {
    display: flex;
    flex-direction: column;
    padding: 16rpx;
    border-radius: $ss-radius-md;
    transition: all 0.2s ease;

    &:active {
      background: rgba(196, 164, 107, 0.1);
    }

    &.highlight {
      background: linear-gradient(
        135deg,
        rgba(196, 164, 107, 0.1) 0%,
        rgba(196, 164, 107, 0.05) 100%
      );

      .data-value {
        color: $ss-primary-color;
      }
    }

    .data-label {
      font-size: 24rpx;
      color: $ss-text-secondary;
      margin-bottom: 12rpx;
    }

    .data-value {
      font-size: 48rpx;
      font-weight: 700;
      color: $ss-text-color;
    }

    .data-compare {
      display: flex;
      align-items: center;
      font-size: 22rpx;
      margin-top: 12rpx;
      padding: 4rpx 12rpx;
      border-radius: 16rpx;
      width: fit-content;

      &.up {
        color: #6b8e5b;
        background: rgba(107, 142, 91, 0.1);
      }

      &:not(.up) {
        color: #c17a6e;
        background: rgba(193, 122, 110, 0.1);
      }
    }
  }
}

// 通用卡片
.section-card {
  margin: 0 32rpx 24rpx;
  padding: 28rpx;
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  box-shadow: $ss-shadow-sm;
  border: 1rpx solid rgba(196, 164, 107, 0.1);

  .section-header {
    display: flex;
    align-items: center;
    margin-bottom: 24rpx;
    padding-bottom: 20rpx;
    border-bottom: 1rpx dashed rgba(196, 164, 107, 0.2);

    .section-icon {
      font-size: 40rpx;
      margin-right: 16rpx;
    }

    .section-title {
      font-size: 32rpx;
      font-weight: 600;
      color: $ss-text-color;
    }
  }
}

// 待办列表
.todo-list {
  .todo-item {
    display: flex;
    align-items: center;
    padding: 24rpx 16rpx;
    margin: 0 -16rpx;
    border-radius: $ss-radius-md;
    transition: all 0.2s ease;

    &:active {
      background: rgba(196, 164, 107, 0.1);
    }

    .todo-dot {
      width: 12rpx;
      height: 12rpx;
      border-radius: 50%;
      background: #c17a6e;
      margin-right: 16rpx;
      flex-shrink: 0;
    }

    .todo-text {
      flex: 1;
      font-size: 28rpx;
      color: $ss-text-color;
    }

    .todo-arrow {
      font-size: 32rpx;
      color: $ss-primary-color;
      font-weight: 500;
    }
  }
}

// 预警列表
.alert-list {
  .alert-item {
    display: flex;
    align-items: center;
    padding: 24rpx 16rpx;
    margin: 0 -16rpx;
    border-radius: $ss-radius-md;
    transition: all 0.2s ease;

    &:active {
      background: rgba(196, 164, 107, 0.1);
    }

    .alert-dot {
      width: 12rpx;
      height: 12rpx;
      border-radius: 50%;
      background: $ss-primary-color;
      margin-right: 16rpx;
      flex-shrink: 0;
    }

    .alert-text {
      flex: 1;
      font-size: 28rpx;
      color: $ss-text-color;
    }

    .alert-arrow {
      font-size: 32rpx;
      color: $ss-primary-color;
      font-weight: 500;
    }
  }
}

// 快捷入口
.quick-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24rpx;

  .quick-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16rpx;
    border-radius: $ss-radius-md;
    transition: all 0.2s ease;

    &:active {
      background: rgba(196, 164, 107, 0.1);
      transform: scale(0.98);
    }

    .quick-icon-wrapper {
      width: 100rpx;
      height: 100rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, $ss-bg-cream 0%, $ss-primary-light 100%);
      border-radius: $ss-radius-lg;
      margin-bottom: 16rpx;
      box-shadow: 0 4rpx 12rpx rgba(196, 164, 107, 0.15);
      border: 1rpx solid rgba(196, 164, 107, 0.2);

      .quick-icon {
        font-size: 52rpx;
      }
    }

    .quick-label {
      font-size: 26rpx;
      color: $ss-text-secondary;
      font-weight: 500;
    }
  }
}

// 底部占位
.bottom-placeholder {
  height: calc(120rpx + env(safe-area-inset-bottom));
}
</style>
