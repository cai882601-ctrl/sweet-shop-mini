<template>
  <view class="page">
    <!-- 顶部搜索区 -->
    <view class="header">
      <view class="search-bar">
        <text class="search-icon">🔍</text>
        <input
          v-model="searchKeyword"
          class="search-input"
          placeholder="搜索订单号/取货码/手机号"
          confirm-type="search"
          @confirm="doSearch"
        />
        <text v-if="searchKeyword" class="clear-btn" @tap="clearSearch">✕</text>
      </view>
    </view>

    <!-- 日期筛选 -->
    <view class="date-filter">
      <view
        v-for="item in dateOptions"
        :key="item.value"
        class="date-item"
        :class="{ active: currentDate === item.value }"
        @tap="switchDate(item.value)"
      >
        <text>{{ item.label }}</text>
      </view>
    </view>

    <!-- 状态Tab -->
    <view class="status-tabs">
      <scroll-view scroll-x class="tabs-scroll">
        <view class="tabs-wrapper">
          <view
            v-for="tab in statusTabs"
            :key="tab.status"
            class="tab-item"
            :class="{ active: currentStatus === tab.status }"
            @tap="switchStatus(tab.status)"
          >
            <text class="tab-label">{{ tab.label }}</text>
            <text v-if="tab.count > 0" class="tab-count">({{ tab.count }})</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 订单列表 -->
    <scroll-view
      scroll-y
      class="order-list"
      refresher-enabled
      :refresher-triggered="isRefreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="loadMore"
    >
      <view v-if="filteredOrders.length > 0">
        <view
          v-for="order in filteredOrders"
          :key="order.id"
          class="order-card"
          @tap="goOrderDetail(order)"
        >
          <!-- 卡片头部 -->
          <view class="card-header">
            <view class="pickup-code">#{{ order.pickupCode }}</view>
            <view class="header-right">
              <text class="order-status" :class="order.status">
                {{ getStatusText(order.status) }}
              </text>
              <text class="order-time">{{ order.orderTime }}</text>
            </view>
          </view>

          <!-- 待付款倒计时 -->
          <view v-if="order.status === 'pending'" class="countdown-bar">
            <text class="countdown-icon">⏰</text>
            <text class="countdown-text">剩余 {{ order.countdown || '25:00' }} 支付</text>
          </view>

          <!-- 商品列表 -->
          <view class="card-items">
            <view v-for="(item, index) in order.items" :key="index" class="item-row">
              <text class="item-name">{{ item.productName }}</text>
              <text class="item-quantity">×{{ item.quantity }}</text>
            </view>
          </view>

          <!-- 用户信息 -->
          <view class="card-user">
            <text class="user-name">{{ order.userName }}</text>
            <text class="user-phone">{{ order.userPhone }}</text>
          </view>

          <!-- 取货信息 -->
          <view class="card-pickup">
            <text class="pickup-icon">📅</text>
            <text class="pickup-text">
              取货: {{ order.pickupDateText }} {{ order.pickupPeriodText }}
            </text>
          </view>

          <!-- 备注 -->
          <view v-if="order.remark" class="card-remark">
            <text class="remark-icon">📝</text>
            <text class="remark-text">{{ order.remark }}</text>
          </view>

          <!-- 卡片底部 -->
          <view class="card-footer">
            <view class="order-amount">
              <text class="amount-label">实付</text>
              <text class="amount-value">¥{{ (order.payableAmount / 100).toFixed(2) }}</text>
            </view>
            <view class="order-actions">
              <!-- 待付款操作 -->
              <template v-if="order.status === 'pending'">
                <view class="action-btn secondary" @tap.stop="remindPay(order)">
                  <text>提醒付款</text>
                </view>
                <view class="action-btn secondary" @tap.stop="cancelOrder(order)">
                  <text>取消</text>
                </view>
              </template>
              <!-- 待取货操作 -->
              <template v-else-if="order.status === 'paid'">
                <view class="action-btn secondary" @tap.stop="contactUser(order)">
                  <text>联系</text>
                </view>
                <view class="action-btn primary" @tap.stop="verifyOrder(order)">
                  <text>核销</text>
                </view>
              </template>
              <!-- 其他状态 -->
              <template v-else>
                <view class="action-btn secondary" @tap.stop="goOrderDetail(order)">
                  <text>查看详情</text>
                </view>
              </template>
            </view>
          </view>
        </view>

        <!-- 加载更多 -->
        <view class="load-more">
          <text v-if="hasMore">加载更多...</text>
          <text v-else>没有更多订单了</text>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-else class="empty-state">
        <text class="empty-icon">📋</text>
        <text class="empty-text">暂无{{ getStatusText(currentStatus) }}订单</text>
      </view>
    </scroll-view>

    <!-- 底部占位 -->
    <view class="bottom-placeholder"></view>

    <!-- 自定义TabBar -->
    <AdminTabBar current="/pages/admin/order/index" />
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import AdminTabBar from '@/components/AdminTabBar.vue'

// 类型定义
interface OrderItem {
  productName: string
  quantity: number
}

interface AdminOrder {
  id: string
  orderNo: string
  pickupCode: string
  status: string
  orderTime: string
  countdown?: string
  items: OrderItem[]
  userName: string
  userPhone: string
  pickupDateText: string
  pickupPeriodText: string
  payableAmount: number
  remark: string
}

// 搜索关键词
const searchKeyword = ref('')

// 日期筛选
const currentDate = ref('today')
const dateOptions = [
  { value: 'today', label: '今天' },
  { value: 'tomorrow', label: '明天' },
  { value: 'custom', label: '自定义' }
]

// 状态Tab
const currentStatus = ref('all')
const statusTabs = reactive([
  { status: 'all', label: '全部', count: 50 },
  { status: 'pending', label: '待付款', count: 5 },
  { status: 'paid', label: '待取货', count: 28 },
  { status: 'completed', label: '已完成', count: 15 },
  { status: 'cancelled', label: '已取消', count: 2 }
])

// 刷新状态
const isRefreshing = ref(false)
const hasMore = ref(false)

// Mock订单数据
const orders = reactive([
  {
    id: '1',
    orderNo: '202501210001',
    pickupCode: '2867',
    status: 'paid',
    orderTime: '14:30下单',
    items: [
      { productName: '原味拿破仑', quantity: 1 },
      { productName: '葡式蛋挞(6个装)', quantity: 2 }
    ],
    userName: '小甜甜',
    userPhone: '138****8888',
    pickupDateText: '明天',
    pickupPeriodText: '下午 14:00-18:00',
    payableAmount: 11900,
    remark: '不要放冰袋'
  },
  {
    id: '2',
    orderNo: '202501210002',
    pickupCode: '2866',
    status: 'pending',
    orderTime: '14:25下单',
    countdown: '25:30',
    items: [{ productName: '原味可颂', quantity: 3 }],
    userName: '张三',
    userPhone: '139****6666',
    pickupDateText: '明天',
    pickupPeriodText: '上午 10:00-12:00',
    payableAmount: 4500,
    remark: ''
  },
  {
    id: '3',
    orderNo: '202501210003',
    pickupCode: '2865',
    status: 'paid',
    orderTime: '14:20下单',
    items: [
      { productName: '巧克力熔岩蛋挞', quantity: 2 },
      { productName: '杏仁可颂', quantity: 1 }
    ],
    userName: '李四',
    userPhone: '137****5555',
    pickupDateText: '今天',
    pickupPeriodText: '下午 14:00-18:00',
    payableAmount: 8200,
    remark: ''
  },
  {
    id: '4',
    orderNo: '202501210004',
    pickupCode: '2864',
    status: 'paid',
    orderTime: '13:50下单',
    items: [{ productName: '法式拿破仑', quantity: 2 }],
    userName: '王五',
    userPhone: '136****4444',
    pickupDateText: '今天',
    pickupPeriodText: '晚间 18:00-20:00',
    payableAmount: 7600,
    remark: '多给点奶油'
  },
  {
    id: '5',
    orderNo: '202501210005',
    pickupCode: '2863',
    status: 'completed',
    orderTime: '12:30下单',
    items: [{ productName: '草莓千层蛋糕', quantity: 1 }],
    userName: '赵六',
    userPhone: '135****3333',
    pickupDateText: '今天',
    pickupPeriodText: '上午 10:00-12:00',
    payableAmount: 6800,
    remark: ''
  },
  {
    id: '6',
    orderNo: '202501210006',
    pickupCode: '2862',
    status: 'pending',
    orderTime: '14:10下单',
    countdown: '18:45',
    items: [
      { productName: '提拉米苏', quantity: 1 },
      { productName: '芒果慕斯', quantity: 1 }
    ],
    userName: '周七',
    userPhone: '134****2222',
    pickupDateText: '明天',
    pickupPeriodText: '下午 14:00-18:00',
    payableAmount: 12800,
    remark: ''
  },
  {
    id: '7',
    orderNo: '202501200007',
    pickupCode: '2861',
    status: 'cancelled',
    orderTime: '昨天 16:20',
    items: [{ productName: '葡式蛋挞(6个装)', quantity: 1 }],
    userName: '孙八',
    userPhone: '133****1111',
    pickupDateText: '今天',
    pickupPeriodText: '上午',
    payableAmount: 4800,
    remark: ''
  }
])

// 过滤后的订单
const filteredOrders = computed(() => {
  let result = [...orders]

  // 状态筛选
  if (currentStatus.value !== 'all') {
    result = result.filter(o => o.status === currentStatus.value)
  }

  // 搜索筛选
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(
      o =>
        o.orderNo.includes(keyword) ||
        o.pickupCode.includes(keyword) ||
        o.userPhone.includes(keyword)
    )
  }

  return result
})

// 获取状态文字
function getStatusText(status: string): string {
  const statusMap: Record<string, string> = {
    all: '全部',
    pending: '待付款',
    paid: '待取货',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

// 搜索
function doSearch() {
  // 搜索逻辑已通过computed实现
  uni.showToast({ title: `搜索: ${searchKeyword.value}`, icon: 'none' })
}

// 清除搜索
function clearSearch() {
  searchKeyword.value = ''
}

// 切换日期
function switchDate(date: string) {
  if (date === 'custom') {
    uni.showToast({ title: '打开日期选择器', icon: 'none' })
    return
  }
  currentDate.value = date
}

// 切换状态
function switchStatus(status: string) {
  currentStatus.value = status
}

// 下拉刷新
function onRefresh() {
  isRefreshing.value = true
  setTimeout(() => {
    isRefreshing.value = false
    uni.showToast({ title: '刷新成功', icon: 'none' })
  }, 1000)
}

// 加载更多
function loadMore() {
  if (hasMore.value) {
    uni.showToast({ title: '加载更多...', icon: 'none' })
  }
}

// 跳转订单详情
function goOrderDetail(order: AdminOrder) {
  uni.navigateTo({ url: `/pages/order/detail?id=${order.id}` })
}

// 提醒付款
function remindPay(order: AdminOrder) {
  uni.showToast({ title: `已提醒 ${order.userName} 付款`, icon: 'success' })
}

// 取消订单
function cancelOrder(order: AdminOrder) {
  uni.showModal({
    title: '取消订单',
    content: `确定取消订单 #${order.pickupCode}？`,
    success: res => {
      if (res.confirm) {
        order.status = 'cancelled'
        uni.showToast({ title: '订单已取消', icon: 'success' })
      }
    }
  })
}

// 联系用户
function contactUser(order: AdminOrder) {
  uni.showModal({
    title: '联系用户',
    content: `拨打电话 ${order.userPhone}？`,
    success: res => {
      if (res.confirm) {
        uni.showToast({ title: '拨打电话', icon: 'none' })
      }
    }
  })
}

// 核销订单
function verifyOrder(order: AdminOrder) {
  const itemsText = order.items.map((i: OrderItem) => `${i.productName}×${i.quantity}`).join(', ')
  uni.showModal({
    title: '确认核销',
    content: `订单 #${order.pickupCode}\n商品: ${itemsText}`,
    success: res => {
      if (res.confirm) {
        order.status = 'completed'
        uni.showToast({ title: '核销成功', icon: 'success' })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: $ss-bg-color;
}

// 顶部搜索区
.header {
  background: linear-gradient(180deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  padding: env(safe-area-inset-top) 32rpx 24rpx;
  padding-top: calc(env(safe-area-inset-top) + 20rpx);
}

.search-bar {
  display: flex;
  align-items: center;
  background: $ss-bg-white;
  border-radius: 40rpx;
  padding: 18rpx 28rpx;
  box-shadow: 0 2rpx 12rpx rgba(196, 164, 107, 0.1);
  border: 1rpx solid rgba(196, 164, 107, 0.15);

  .search-icon {
    font-size: 32rpx;
    margin-right: 16rpx;
    opacity: 0.6;
  }

  .search-input {
    flex: 1;
    font-size: 28rpx;
    background: transparent;
    color: $ss-text-color;
  }

  .clear-btn {
    font-size: 28rpx;
    color: $ss-text-placeholder;
    padding: 8rpx;
  }
}

// 日期筛选
.date-filter {
  display: flex;
  background: linear-gradient(180deg, $ss-bg-cream 0%, $ss-bg-white 100%);
  padding: 20rpx 32rpx;
  gap: 20rpx;

  .date-item {
    padding: 14rpx 36rpx;
    font-size: 26rpx;
    color: $ss-text-secondary;
    background: $ss-bg-white;
    border-radius: 32rpx;
    border: 1rpx solid rgba(196, 164, 107, 0.2);
    transition: all 0.2s ease;

    &.active {
      color: $ss-text-white;
      background: $ss-gradient-primary;
      border-color: transparent;
      box-shadow: 0 4rpx 12rpx rgba(196, 164, 107, 0.3);
    }
  }
}

// 状态Tab
.status-tabs {
  background: $ss-bg-white;
  border-bottom: 1rpx solid rgba(196, 164, 107, 0.1);

  .tabs-scroll {
    white-space: nowrap;
  }

  .tabs-wrapper {
    display: inline-flex;
    padding: 0 16rpx;
  }

  .tab-item {
    display: inline-flex;
    align-items: center;
    padding: 28rpx 24rpx;
    font-size: 28rpx;
    color: $ss-text-secondary;
    position: relative;
    transition: all 0.2s ease;

    &.active {
      color: $ss-primary-color;
      font-weight: 600;

      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 48rpx;
        height: 6rpx;
        background: $ss-gradient-primary;
        border-radius: 3rpx;
      }
    }

    .tab-count {
      margin-left: 4rpx;
    }
  }
}

// 订单列表
.order-list {
  height: calc(100vh - 380rpx - 120rpx - env(safe-area-inset-bottom));
}

// 订单卡片
.order-card {
  margin: 24rpx 32rpx;
  padding: 28rpx;
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  box-shadow: $ss-shadow-sm;
  border: 1rpx solid rgba(196, 164, 107, 0.1);
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.995);
    box-shadow: $ss-shadow-base;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;

  .pickup-code {
    font-size: 40rpx;
    font-weight: 700;
    color: $ss-primary-color;
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 16rpx;
  }

  .order-status {
    font-size: 24rpx;
    padding: 8rpx 20rpx;
    border-radius: 20rpx;
    font-weight: 500;

    &.pending {
      color: $ss-primary-color;
      background: linear-gradient(
        135deg,
        rgba(196, 164, 107, 0.15) 0%,
        rgba(196, 164, 107, 0.1) 100%
      );
    }

    &.paid {
      color: #5b8ac4;
      background: linear-gradient(
        135deg,
        rgba(91, 138, 196, 0.15) 0%,
        rgba(91, 138, 196, 0.1) 100%
      );
    }

    &.completed {
      color: #6b8e5b;
      background: linear-gradient(
        135deg,
        rgba(107, 142, 91, 0.15) 0%,
        rgba(107, 142, 91, 0.1) 100%
      );
    }

    &.cancelled {
      color: $ss-text-placeholder;
      background: rgba(153, 153, 153, 0.1);
    }
  }

  .order-time {
    font-size: 24rpx;
    color: $ss-text-placeholder;
  }
}

.countdown-bar {
  display: flex;
  align-items: center;
  padding: 14rpx 20rpx;
  background: linear-gradient(135deg, rgba(196, 164, 107, 0.15) 0%, rgba(196, 164, 107, 0.08) 100%);
  border-radius: $ss-radius-md;
  margin-bottom: 20rpx;

  .countdown-icon {
    font-size: 28rpx;
    margin-right: 12rpx;
  }

  .countdown-text {
    font-size: 26rpx;
    color: $ss-primary-color;
    font-weight: 500;
  }
}

.card-items {
  padding: 20rpx 0;
  border-bottom: 1rpx dashed rgba(196, 164, 107, 0.2);

  .item-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10rpx 0;

    .item-name {
      font-size: 28rpx;
      color: $ss-text-color;
    }

    .item-quantity {
      font-size: 28rpx;
      color: $ss-text-secondary;
      padding: 4rpx 12rpx;
      background: rgba(196, 164, 107, 0.1);
      border-radius: 16rpx;
    }
  }
}

.card-user {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 20rpx 0;
  border-bottom: 1rpx dashed rgba(196, 164, 107, 0.2);

  .user-name {
    font-size: 28rpx;
    color: $ss-text-color;
    font-weight: 500;
  }

  .user-phone {
    font-size: 26rpx;
    color: $ss-text-secondary;
  }
}

.card-pickup {
  display: flex;
  align-items: center;
  padding: 20rpx 0;

  .pickup-icon {
    font-size: 32rpx;
    margin-right: 12rpx;
  }

  .pickup-text {
    font-size: 28rpx;
    color: $ss-primary-color;
    font-weight: 500;
  }
}

.card-remark {
  display: flex;
  align-items: flex-start;
  padding: 16rpx 20rpx;
  background: linear-gradient(135deg, $ss-bg-cream 0%, rgba(196, 164, 107, 0.1) 100%);
  border-radius: $ss-radius-md;
  margin-top: 12rpx;

  .remark-icon {
    font-size: 28rpx;
    margin-right: 12rpx;
    flex-shrink: 0;
  }

  .remark-text {
    font-size: 26rpx;
    color: $ss-primary-color;
    line-height: 1.5;
  }
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 24rpx;
  margin-top: 20rpx;
  border-top: 1rpx solid rgba(196, 164, 107, 0.15);

  .order-amount {
    display: flex;
    align-items: baseline;
    gap: 8rpx;

    .amount-label {
      font-size: 24rpx;
      color: $ss-text-secondary;
    }

    .amount-value {
      font-size: 40rpx;
      font-weight: 700;
      color: $ss-primary-color;
    }
  }

  .order-actions {
    display: flex;
    gap: 16rpx;
  }
}

.action-btn {
  padding: 14rpx 28rpx;
  font-size: 26rpx;
  border-radius: 32rpx;
  font-weight: 500;
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.98);
  }

  &.primary {
    color: $ss-text-white;
    background: $ss-gradient-primary;
    box-shadow: 0 4rpx 12rpx rgba(196, 164, 107, 0.3);
  }

  &.secondary {
    color: $ss-text-secondary;
    background: $ss-bg-cream;
    border: 1rpx solid rgba(196, 164, 107, 0.3);
  }
}

// 加载更多
.load-more {
  padding: 40rpx;
  text-align: center;
  font-size: 26rpx;
  color: $ss-text-placeholder;
}

// 空状态
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 32rpx;

  .empty-icon {
    font-size: 120rpx;
    margin-bottom: 32rpx;
    opacity: 0.6;
  }

  .empty-text {
    font-size: 30rpx;
    color: $ss-text-secondary;
  }
}

// 底部占位
.bottom-placeholder {
  height: calc(120rpx + env(safe-area-inset-bottom));
}
</style>
