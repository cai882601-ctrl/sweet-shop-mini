<template>
  <view class="page">
    <!-- 顶部导航 -->
    <view class="header">
      <view class="header__content">
        <text class="title">我的订单</text>
      </view>
    </view>

    <!-- 状态Tab -->
    <view class="tabs">
      <view
        v-for="tab in tabs"
        :key="tab.value"
        class="tab-item"
        :class="{ active: currentTab === tab.value }"
        @tap="switchTab(tab.value)"
      >
        <text class="tab-text">{{ tab.label }}</text>
        <view v-if="tab.count && tab.count > 0" class="tab-badge">
          {{ tab.count > 99 ? '99+' : tab.count }}
        </view>
      </view>
    </view>

    <!-- 订单列表 -->
    <scroll-view
      v-if="filteredOrders.length > 0"
      scroll-y
      class="order-list"
      @scrolltolower="loadMore"
    >
      <view
        v-for="order in filteredOrders"
        :key="order.id"
        class="order-card"
        @tap="goOrderDetail(order)"
      >
        <!-- 订单头部 -->
        <view class="order-header">
          <text class="order-no">订单号: {{ order.orderNo }}</text>
          <text class="order-status" :class="order.status">{{ getStatusText(order.status) }}</text>
        </view>

        <!-- 商品列表 -->
        <view class="order-products">
          <view v-for="item in order.items.slice(0, 2)" :key="item.productId" class="product-item">
            <image class="product-image" :src="item.image" mode="aspectFill" />
            <view class="product-info">
              <text class="product-name">{{ item.productName }}</text>
              <text class="product-quantity">×{{ item.quantity }}</text>
            </view>
          </view>
          <view v-if="order.items.length > 2" class="more-products">
            <text>等{{ order.items.length }}件商品</text>
          </view>
        </view>

        <!-- 订单汇总 -->
        <view class="order-summary">
          <text class="item-count">共{{ order.itemCount }}件</text>
          <view class="pay-amount">
            <text class="label">实付</text>
            <text class="amount">¥{{ (order.payableAmount / 100).toFixed(2) }}</text>
          </view>
        </view>

        <!-- 待付款倒计时 -->
        <view v-if="order.status === 'pending'" class="countdown-bar">
          <text class="countdown-icon">⏰</text>
          <text class="countdown-text">请在 {{ order.countdown || '30:00' }} 内完成支付</text>
        </view>

        <!-- 待取货信息 -->
        <view v-if="order.status === 'paid'" class="pickup-bar">
          <view class="pickup-time">
            <text class="pickup-icon">📅</text>
            <text class="pickup-text">{{ order.pickupDate }} {{ order.pickupPeriod }}取货</text>
          </view>
          <view class="pickup-code">
            <text class="code-label">取货码</text>
            <text class="code-value">{{ order.pickupCode }}</text>
          </view>
        </view>

        <!-- 操作按钮 -->
        <view class="order-actions">
          <!-- 待付款 -->
          <template v-if="order.status === 'pending'">
            <view class="action-btn secondary" @tap.stop="cancelOrder(order)">
              <text>取消订单</text>
            </view>
            <view class="action-btn primary" @tap.stop="goPayment(order)">
              <text>去支付</text>
            </view>
          </template>

          <!-- 待取货 -->
          <template v-else-if="order.status === 'paid'">
            <view class="action-btn secondary" @tap.stop="goOrderDetail(order)">
              <text>查看详情</text>
            </view>
            <view class="action-btn primary" @tap.stop="openNavigation(order)">
              <text>导航</text>
            </view>
          </template>

          <!-- 已完成 -->
          <template v-else-if="order.status === 'completed'">
            <view class="action-btn secondary" @tap.stop="goOrderDetail(order)">
              <text>查看详情</text>
            </view>
            <view class="action-btn primary" @tap.stop="reorder(order)">
              <text>再来一单</text>
            </view>
          </template>

          <!-- 已取消 -->
          <template v-else-if="order.status === 'cancelled'">
            <view class="action-btn secondary" @tap.stop="goOrderDetail(order)">
              <text>查看详情</text>
            </view>
          </template>
        </view>
      </view>

      <!-- 加载更多 -->
      <view v-if="hasMore" class="load-more">
        <text>加载更多...</text>
      </view>
      <view v-else class="no-more">
        <text>没有更多订单了</text>
      </view>
    </scroll-view>

    <!-- 空状态 -->
    <view v-else class="empty-wrapper">
      <SsEmpty
        type="order"
        :text="emptyText"
        hint="快去下单尝尝美味甜品吧"
        :show-action="true"
        action-text="去逛逛"
        @action="goHome"
      />
    </view>

    <!-- TabBar -->
    <TabBar current="/pages/order/index" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import SsEmpty from '@/components/common/Empty/index.vue'
import TabBar from '@/components/common/TabBar/index.vue'

// 订单类型定义
interface OrderItem {
  productId: string
  productName: string
  image: string
  quantity: number
}

interface Order {
  id: string
  orderNo: string
  status: 'pending' | 'paid' | 'completed' | 'cancelled'
  items: OrderItem[]
  itemCount: number
  payableAmount: number
  pickupDate?: string
  pickupPeriod?: string
  pickupCode?: string
  countdown?: string
  createdAt: string
}

// 当前Tab
const currentTab = ref('all')

// Tab配置
const tabs = computed(() => [
  { label: '全部', value: 'all', count: 0 },
  { label: '待付款', value: 'pending', count: pendingCount.value },
  { label: '待取货', value: 'paid', count: paidCount.value },
  { label: '已完成', value: 'completed', count: 0 }
])

// Mock 订单数据
const orders = ref<Order[]>([
  {
    id: '1',
    orderNo: '202501210001',
    status: 'paid',
    items: [
      {
        productId: 'p1',
        productName: '法式拿破仑 千层酥皮配香草卡仕达',
        image: 'https://picsum.photos/200/200?random=50',
        quantity: 1
      },
      {
        productId: 'p2',
        productName: '葡式蛋挞 经典原味 (6个装)',
        image: 'https://picsum.photos/200/200?random=51',
        quantity: 2
      }
    ],
    itemCount: 3,
    payableAmount: 13400,
    pickupDate: '1月22日',
    pickupPeriod: '下午',
    pickupCode: '2867',
    createdAt: '2025-01-21 10:30'
  },
  {
    id: '2',
    orderNo: '202501210002',
    status: 'pending',
    items: [
      {
        productId: 'p3',
        productName: '原味可颂 法式黄油香',
        image: 'https://picsum.photos/200/200?random=52',
        quantity: 3
      }
    ],
    itemCount: 3,
    payableAmount: 4500,
    countdown: '25:30',
    createdAt: '2025-01-21 11:00'
  },
  {
    id: '3',
    orderNo: '202501200003',
    status: 'completed',
    items: [
      {
        productId: 'p4',
        productName: '巧克力熔岩蛋挞',
        image: 'https://picsum.photos/200/200?random=53',
        quantity: 2
      },
      {
        productId: 'p5',
        productName: '杏仁可颂 酥脆杏仁片',
        image: 'https://picsum.photos/200/200?random=54',
        quantity: 1
      },
      {
        productId: 'p6',
        productName: '草莓拿破仑',
        image: 'https://picsum.photos/200/200?random=55',
        quantity: 1
      }
    ],
    itemCount: 4,
    payableAmount: 8200,
    pickupDate: '1月20日',
    pickupPeriod: '下午',
    pickupCode: '1234',
    createdAt: '2025-01-19 14:20'
  },
  {
    id: '4',
    orderNo: '202501190004',
    status: 'completed',
    items: [
      {
        productId: 'p1',
        productName: '法式拿破仑',
        image: 'https://picsum.photos/200/200?random=56',
        quantity: 2
      }
    ],
    itemCount: 2,
    payableAmount: 7600,
    pickupDate: '1月19日',
    pickupPeriod: '上午',
    pickupCode: '5678',
    createdAt: '2025-01-18 16:30'
  },
  {
    id: '5',
    orderNo: '202501180005',
    status: 'cancelled',
    items: [
      {
        productId: 'p2',
        productName: '葡式蛋挞 (6个装)',
        image: 'https://picsum.photos/200/200?random=57',
        quantity: 1
      }
    ],
    itemCount: 1,
    payableAmount: 4800,
    createdAt: '2025-01-18 09:15'
  },
  {
    id: '6',
    orderNo: '202501210006',
    status: 'pending',
    items: [
      {
        productId: 'p7',
        productName: '草莓千层蛋糕',
        image: 'https://picsum.photos/200/200?random=58',
        quantity: 1
      },
      {
        productId: 'p8',
        productName: '提拉米苏',
        image: 'https://picsum.photos/200/200?random=59',
        quantity: 1
      }
    ],
    itemCount: 2,
    payableAmount: 12800,
    countdown: '18:45',
    createdAt: '2025-01-21 11:30'
  }
])

// 计算各状态数量
const pendingCount = computed(() => orders.value.filter(o => o.status === 'pending').length)
const paidCount = computed(() => orders.value.filter(o => o.status === 'paid').length)

// 过滤后的订单
const filteredOrders = computed(() => {
  if (currentTab.value === 'all') {
    return orders.value
  }
  return orders.value.filter(order => order.status === currentTab.value)
})

// 空状态文案
const emptyText = computed(() => {
  const textMap: Record<string, string> = {
    all: '暂无订单',
    pending: '暂无待付款订单',
    paid: '暂无待取货订单',
    completed: '暂无已完成订单'
  }
  return textMap[currentTab.value] || '暂无订单'
})

// 是否有更多
const hasMore = ref(false)

// 获取状态文字
function getStatusText(status: string) {
  const textMap: Record<string, string> = {
    pending: '待付款',
    paid: '待取货',
    completed: '已完成',
    cancelled: '已取消'
  }
  return textMap[status] || status
}

// 切换Tab
function switchTab(tab: string) {
  currentTab.value = tab
}

// 加载更多
function loadMore() {
  // TODO: 分页加载
}

// 跳转订单详情
function goOrderDetail(order: Order) {
  uni.navigateTo({ url: `/pages/order/detail?id=${order.id}` })
}

// 去支付
function goPayment(order: Order) {
  uni.showLoading({ title: '支付中...' })
  setTimeout(() => {
    uni.hideLoading()
    // 模拟支付成功，更新订单状态
    order.status = 'paid'
    order.pickupCode = String(Math.floor(1000 + Math.random() * 9000))
    order.pickupDate = '1月22日'
    order.pickupPeriod = '下午'
    uni.showToast({ title: '支付成功', icon: 'success' })
  }, 1500)
}

// 取消订单
function cancelOrder(order: Order) {
  uni.showModal({
    title: '提示',
    content: '确定取消订单吗？',
    success: res => {
      if (res.confirm) {
        order.status = 'cancelled'
        uni.showToast({ title: '订单已取消', icon: 'success' })
      }
    }
  })
}

// 导航
function openNavigation(_order: Order) {
  uni.openLocation({
    latitude: 24.7325,
    longitude: 118.6482,
    name: '私房甜品工作室',
    address: '石狮市宝盖路168号',
    scale: 18
  })
}

// 再来一单
function reorder(_order: Order) {
  uni.showToast({ title: '已加入购物车', icon: 'success' })
  setTimeout(() => {
    uni.switchTab({ url: '/pages/cart/index' })
  }, 1500)
}

// 去首页
function goHome() {
  uni.switchTab({ url: '/pages/index/index' })
}

onMounted(() => {
  // 可以从页面参数获取默认Tab
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: $ss-bg-color;
  display: flex;
  flex-direction: column;
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

// 顶部导航 - 暖色渐变
.header {
  background: linear-gradient(180deg, $ss-bg-cream 0%, $ss-bg-color 100%);
  padding-top: env(safe-area-inset-top);

  &__content {
    padding: 32rpx;
  }

  .title {
    font-size: $ss-font-xl;
    font-weight: 600;
    color: $ss-text-color;
  }
}

// 状态Tab - 卡片风格
.tabs {
  display: flex;
  background: linear-gradient(135deg, $ss-bg-cream 0%, $ss-primary-light 100%);
  margin: 0 32rpx 24rpx;
  padding: 8rpx;
  border-radius: $ss-radius-lg;
  box-shadow: $ss-shadow-sm;

  .tab-item {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20rpx 0;
    position: relative;
    border-radius: $ss-radius-md;
    transition: all 0.3s ease;

    .tab-text {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
      transition: all 0.3s ease;
    }

    .tab-badge {
      min-width: 32rpx;
      height: 32rpx;
      padding: 0 8rpx;
      margin-left: 6rpx;
      font-size: 20rpx;
      color: $ss-text-white;
      background: $ss-gradient-primary;
      border-radius: 16rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2rpx 8rpx rgba(196, 164, 107, 0.3);
    }

    &.active {
      background-color: $ss-bg-white;
      box-shadow: $ss-shadow-sm;

      .tab-text {
        color: $ss-primary-color;
        font-weight: 600;
      }
    }
  }
}

// 订单列表
.order-list {
  flex: 1;
  padding: 0 32rpx 24rpx;
  width: 100%;
  box-sizing: border-box;
}

// 订单卡片 - 24rpx圆角，奶油色渐变背景，柔和阴影
.order-card {
  width: 100%;
  box-sizing: border-box;
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  margin-bottom: 24rpx;
  overflow: hidden;
  box-shadow: $ss-shadow-base;
  border: 1rpx solid rgba(196, 164, 107, 0.1);
}

// 订单头部
.order-header {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx;
  background: linear-gradient(135deg, rgba(196, 164, 107, 0.08) 0%, rgba(196, 164, 107, 0.03) 100%);
  border-bottom: 1rpx solid rgba(196, 164, 107, 0.15);

  .order-no {
    flex: 1;
    min-width: 0;
    font-size: $ss-font-sm;
    color: $ss-text-secondary;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .order-status {
    flex-shrink: 0;
    margin-left: 16rpx;
    font-size: $ss-font-xs;
    font-weight: 600;
    padding: 6rpx 16rpx;
    border-radius: 20rpx;

    // 待付款 - 焦糖色系
    &.pending {
      color: $ss-primary-color;
      background: linear-gradient(
        135deg,
        rgba(196, 164, 107, 0.2) 0%,
        rgba(196, 164, 107, 0.1) 100%
      );
      border: 1rpx solid rgba(196, 164, 107, 0.3);
    }

    // 待取货 - 温暖绿色
    &.paid {
      color: #6b8e5b;
      background: linear-gradient(
        135deg,
        rgba(107, 142, 91, 0.15) 0%,
        rgba(107, 142, 91, 0.08) 100%
      );
      border: 1rpx solid rgba(107, 142, 91, 0.25);
    }

    // 已完成 - 柔和灰棕
    &.completed {
      color: #8b7355;
      background: linear-gradient(
        135deg,
        rgba(139, 115, 85, 0.12) 0%,
        rgba(139, 115, 85, 0.06) 100%
      );
      border: 1rpx solid rgba(139, 115, 85, 0.2);
    }

    // 已取消
    &.cancelled {
      color: $ss-text-placeholder;
      background-color: $ss-bg-color;
      border: 1rpx solid $ss-border-light;
    }
  }
}

// 商品列表
.order-products {
  width: 100%;
  box-sizing: border-box;
  padding: 20rpx 24rpx;

  .product-item {
    width: 100%;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    padding: 12rpx 0;

    .product-image {
      width: 88rpx;
      height: 88rpx;
      border-radius: $ss-radius-md;
      flex-shrink: 0;
      box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
    }

    .product-info {
      flex: 1;
      min-width: 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-left: 20rpx;

      .product-name {
        flex: 1;
        min-width: 0;
        font-size: $ss-font-sm;
        color: $ss-text-color;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        line-height: 1.4;
      }

      .product-quantity {
        flex-shrink: 0;
        margin-left: 16rpx;
        font-size: $ss-font-sm;
        color: $ss-primary-color;
        font-weight: 500;
      }
    }
  }

  .more-products {
    padding: 12rpx 0 4rpx;
    font-size: $ss-font-xs;
    color: $ss-text-placeholder;
  }
}

// 订单汇总
.order-summary {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 24rpx;
  border-top: 1rpx solid rgba(196, 164, 107, 0.15);

  .item-count {
    flex: 1;
    min-width: 0;
    font-size: $ss-font-sm;
    color: $ss-text-secondary;
  }

  .pay-amount {
    flex-shrink: 0;
    display: flex;
    align-items: baseline;

    .label {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
      margin-right: 8rpx;
    }

    .amount {
      font-size: 36rpx;
      font-weight: 700;
      color: $ss-primary-color;
    }
  }
}

// 待付款倒计时 - 使用品牌暖色
.countdown-bar {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  background: linear-gradient(135deg, rgba(196, 164, 107, 0.15) 0%, rgba(196, 164, 107, 0.08) 100%);
  border-top: 1rpx solid rgba(196, 164, 107, 0.2);

  .countdown-icon {
    flex-shrink: 0;
    font-size: 32rpx;
    margin-right: 12rpx;
  }

  .countdown-text {
    flex: 1;
    min-width: 0;
    font-size: $ss-font-sm;
    color: $ss-primary-color;
    font-weight: 500;
  }
}

// 待取货信息 - 使用温暖绿色
.pickup-bar {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 24rpx;
  background: linear-gradient(135deg, rgba(107, 142, 91, 0.12) 0%, rgba(107, 142, 91, 0.06) 100%);
  border-top: 1rpx solid rgba(107, 142, 91, 0.15);

  .pickup-time {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;

    .pickup-icon {
      flex-shrink: 0;
      font-size: 32rpx;
      margin-right: 12rpx;
    }

    .pickup-text {
      flex: 1;
      min-width: 0;
      font-size: $ss-font-sm;
      color: #6b8e5b;
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .pickup-code {
    flex-shrink: 0;
    margin-left: 16rpx;
    display: flex;
    align-items: center;
    background: $ss-bg-white;
    padding: 8rpx 16rpx;
    border-radius: $ss-radius-md;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);

    .code-label {
      font-size: $ss-font-xs;
      color: $ss-text-secondary;
      margin-right: 8rpx;
    }

    .code-value {
      font-size: $ss-font-lg;
      font-weight: 700;
      color: #6b8e5b;
      letter-spacing: 4rpx;
    }
  }
}

// 操作按钮
.order-actions {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  justify-content: flex-end;
  gap: 20rpx;
  padding: 20rpx 24rpx;
  border-top: 1rpx solid rgba(196, 164, 107, 0.15);

  .action-btn {
    flex-shrink: 0;
    padding: 16rpx 36rpx;
    border-radius: 36rpx;
    font-size: $ss-font-sm;
    font-weight: 500;
    transition: all 0.2s ease;

    &.primary {
      background: $ss-gradient-primary;
      color: $ss-text-white;
      box-shadow: 0 4rpx 16rpx rgba(196, 164, 107, 0.4);

      &:active {
        transform: scale(0.96);
        box-shadow: 0 2rpx 8rpx rgba(196, 164, 107, 0.3);
      }
    }

    &.secondary {
      background: linear-gradient(135deg, $ss-bg-cream 0%, $ss-bg-white 100%);
      color: $ss-text-secondary;
      border: 1rpx solid rgba(196, 164, 107, 0.3);

      &:active {
        background: $ss-bg-cream;
      }
    }
  }
}

// 加载更多
.load-more,
.no-more {
  text-align: center;
  padding: 32rpx;
  font-size: $ss-font-sm;
  color: $ss-text-placeholder;
}

// 空状态
.empty-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80rpx 0;
}
</style>
