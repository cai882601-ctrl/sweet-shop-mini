<template>
  <view class="page">
    <!-- 支付成功状态 -->
    <template v-if="status === 'success'">
      <!-- 成功状态区 -->
      <view class="status-section success">
        <view class="status-icon">
          <text class="icon-check">✓</text>
        </view>
        <text class="status-text">支付成功</text>
        <text class="status-amount">¥{{ (paidAmount / 100).toFixed(2) }}</text>
      </view>

      <!-- 取货信息卡片 -->
      <view class="pickup-card">
        <!-- 取货码 -->
        <view class="pickup-code-section">
          <text class="code-title">取货码</text>
          <view class="code-box">
            <text v-for="(digit, index) in pickupCode.split('')" :key="index" class="code-digit">
              {{ digit }}
            </text>
          </view>
          <text class="code-hint">到店出示此码核销</text>
        </view>

        <view class="divider"></view>

        <!-- 取货信息 -->
        <view class="pickup-info">
          <view class="info-item">
            <text class="info-icon">📅</text>
            <text class="info-label">取货日期</text>
            <text class="info-value">{{ pickupDateDisplay }}</text>
          </view>
          <view class="info-item">
            <text class="info-icon">🕐</text>
            <text class="info-label">取货时段</text>
            <text class="info-value">{{ pickupPeriodText }}</text>
          </view>
          <view class="info-item">
            <text class="info-icon">📍</text>
            <text class="info-label">取货地址</text>
            <text class="info-value address">{{ shopAddress }}</text>
          </view>
        </view>

        <!-- 操作按钮 -->
        <view class="pickup-actions">
          <view class="action-btn" @tap="copyAddress">
            <text class="action-icon">📋</text>
            <text class="action-text">复制地址</text>
          </view>
          <view class="action-btn" @tap="openNavigation">
            <text class="action-icon">🧭</text>
            <text class="action-text">导航</text>
          </view>
        </view>
      </view>

      <!-- 温馨提示 -->
      <view class="tips-section">
        <text class="tips-title">温馨提示</text>
        <view class="tips-list">
          <text class="tips-item">· 请按时取货，过时不候哦~</text>
          <text class="tips-item">· 取货前会收到微信消息提醒</text>
          <text class="tips-item">· 如需取消订单请提前联系客服</text>
        </view>
      </view>

      <!-- 底部按钮 -->
      <view class="bottom-actions">
        <SsButton type="secondary" @click="viewOrder">查看订单</SsButton>
        <SsButton type="primary" @click="goHome">继续逛逛</SsButton>
      </view>
    </template>

    <!-- 支付失败/待支付状态 -->
    <template v-else>
      <!-- 失败状态区 -->
      <view class="status-section fail">
        <view class="status-icon">
          <text class="icon-warn">!</text>
        </view>
        <text class="status-text">支付未完成</text>
        <text class="status-desc">订单已创建，请尽快完成支付</text>
      </view>

      <!-- 订单信息卡片 -->
      <view class="order-card">
        <view class="order-item">
          <text class="order-label">订单编号</text>
          <text class="order-value">{{ orderNo }}</text>
        </view>
        <view class="order-item">
          <text class="order-label">订单金额</text>
          <text class="order-value price">¥{{ (orderAmount / 100).toFixed(2) }}</text>
        </view>
        <view class="order-item">
          <text class="order-label">下单时间</text>
          <text class="order-value">{{ orderTime }}</text>
        </view>

        <view class="countdown-section">
          <text class="countdown-icon">⚠️</text>
          <text class="countdown-text">请在30分钟内完成支付</text>
          <text class="countdown-time">剩余 {{ countdownText }}</text>
        </view>
      </view>

      <!-- 底部按钮 -->
      <view class="bottom-actions">
        <SsButton type="secondary" @click="cancelOrder">取消订单</SsButton>
        <SsButton type="primary" @click="retryPayment">重新支付</SsButton>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import SsButton from '@/components/common/Button/index.vue'

// 页面状态
const status = ref<'success' | 'fail'>('success')

// Mock 数据 - 支付成功
const paidAmount = ref(12400) // 124元
const pickupCode = ref('2867')
const pickupDate = ref('tomorrow')
const pickupPeriod = ref('afternoon')
const shopAddress = ref('石狮市宝盖路168号私房甜品工作室')
const shopLocation = ref({
  latitude: 24.7325,
  longitude: 118.6482,
  name: '私房甜品工作室'
})

// Mock 数据 - 支付失败
const orderId = ref('ORD202501210001')
const orderNo = ref('202501210001')
const orderAmount = ref(12400)
const orderTime = ref('2025-01-20 15:30')
const countdownText = ref('29:59')

// 计算取货日期显示
const pickupDateDisplay = computed(() => {
  const date = new Date()
  const offset = pickupDate.value === 'tomorrow' ? 1 : 2
  date.setDate(date.getDate() + offset)
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const prefix = pickupDate.value === 'tomorrow' ? '明天' : '后天'
  return `${prefix} ${date.getMonth() + 1}月${date.getDate()}日 (${weekdays[date.getDay()]})`
})

// 计算取货时段显示
const pickupPeriodText = computed(() => {
  const periods: Record<string, string> = {
    morning: '上午 10:00-12:00',
    afternoon: '下午 14:00-18:00',
    evening: '晚间 18:00-20:00'
  }
  return periods[pickupPeriod.value] || ''
})

// 倒计时
let countdownTimer: number | null = null

function startCountdown() {
  let remaining = 30 * 60 // 30分钟

  countdownTimer = setInterval(() => {
    remaining--
    if (remaining <= 0) {
      clearInterval(countdownTimer!)
      countdownText.value = '00:00'
      // 订单超时，可以刷新状态
    } else {
      const minutes = Math.floor(remaining / 60)
      const seconds = remaining % 60
      countdownText.value = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    }
  }, 1000) as unknown as number
}

onMounted(() => {
  // 解析页面参数
  // const pages = getCurrentPages()
  // const currentPage = pages[pages.length - 1]
  // const options = (currentPage as any).options || {}

  // 模拟支付成功状态
  status.value = 'success'

  // 如果是失败状态，启动倒计时
  if (status.value === 'fail') {
    startCountdown()
  }
})

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
})

// 复制地址
function copyAddress() {
  uni.setClipboardData({
    data: shopAddress.value,
    success: () => {
      uni.showToast({ title: '地址已复制', icon: 'success' })
    }
  })
}

// 打开导航
function openNavigation() {
  uni.openLocation({
    latitude: shopLocation.value.latitude,
    longitude: shopLocation.value.longitude,
    name: shopLocation.value.name,
    address: shopAddress.value,
    scale: 18
  })
}

// 查看订单
function viewOrder() {
  uni.navigateTo({ url: `/pages/order/detail?id=${orderId.value}` })
}

// 继续逛逛
function goHome() {
  uni.switchTab({ url: '/pages/index/index' })
}

// 重新支付
function retryPayment() {
  uni.showLoading({ title: '支付中...' })
  setTimeout(() => {
    uni.hideLoading()
    // 模拟支付成功
    status.value = 'success'
    uni.showToast({ title: '支付成功', icon: 'success' })
  }, 1500)
}

// 取消订单
function cancelOrder() {
  uni.showModal({
    title: '提示',
    content: '确定取消订单吗？',
    success: res => {
      if (res.confirm) {
        uni.showToast({ title: '订单已取消', icon: 'success' })
        setTimeout(() => {
          uni.switchTab({ url: '/pages/index/index' })
        }, 1500)
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: $ss-bg-color;
  padding-bottom: env(safe-area-inset-bottom);
}

// 状态区域 - 使用暖色渐变
.status-section {
  padding: 100rpx 32rpx 80rpx;
  display: flex;
  flex-direction: column;
  align-items: center;

  &.success {
    background: linear-gradient(180deg, rgba(107, 142, 91, 0.15) 0%, $ss-bg-color 100%);

    .status-icon {
      background: linear-gradient(135deg, #6b8e5b 0%, #5a7a4a 100%);
      box-shadow: 0 8rpx 24rpx rgba(107, 142, 91, 0.3);
    }
  }

  &.fail {
    background: linear-gradient(180deg, rgba(196, 164, 107, 0.15) 0%, $ss-bg-color 100%);

    .status-icon {
      background: $ss-gradient-primary;
      box-shadow: 0 8rpx 24rpx rgba(196, 164, 107, 0.3);
    }
  }

  .status-icon {
    width: 140rpx;
    height: 140rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 32rpx;

    .icon-check,
    .icon-warn {
      font-size: 72rpx;
      color: $ss-text-white;
      font-weight: bold;
    }
  }

  .status-text {
    font-size: 40rpx;
    font-weight: 700;
    color: $ss-text-color;
    margin-bottom: 16rpx;
  }

  .status-amount {
    font-size: 64rpx;
    font-weight: 700;
    color: $ss-primary-color;
  }

  .status-desc {
    font-size: $ss-font-sm;
    color: $ss-text-secondary;
  }
}

// 取货信息卡片 - 统一卡片风格
.pickup-card {
  margin: 0 32rpx;
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  padding: 36rpx;
  box-shadow: $ss-shadow-base;
  border: 1rpx solid rgba(196, 164, 107, 0.1);
}

// 取货码 - 强调显示
.pickup-code-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 36rpx;

  .code-title {
    font-size: $ss-font-sm;
    color: $ss-text-secondary;
    margin-bottom: 24rpx;
  }

  .code-box {
    display: flex;
    gap: 20rpx;
    margin-bottom: 20rpx;
  }

  .code-digit {
    width: 88rpx;
    height: 110rpx;
    background: linear-gradient(135deg, $ss-bg-cream 0%, $ss-primary-light 100%);
    border: 3rpx solid $ss-primary-color;
    border-radius: $ss-radius-md;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 60rpx;
    font-weight: 700;
    color: $ss-primary-color;
    box-shadow: 0 4rpx 12rpx rgba(196, 164, 107, 0.2);
  }

  .code-hint {
    font-size: $ss-font-xs;
    color: $ss-text-placeholder;
  }
}

.divider {
  height: 1rpx;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(196, 164, 107, 0.3) 50%,
    transparent 100%
  );
  margin: 8rpx 0 28rpx;
}

// 取货信息
.pickup-info {
  .info-item {
    display: flex;
    align-items: flex-start;
    padding: 14rpx 0;

    .info-icon {
      font-size: 36rpx;
      margin-right: 14rpx;
    }

    .info-label {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
      width: 120rpx;
      flex-shrink: 0;
    }

    .info-value {
      flex: 1;
      font-size: $ss-font-sm;
      color: $ss-text-color;
      font-weight: 500;

      &.address {
        font-size: $ss-font-xs;
        font-weight: 400;
        line-height: 1.6;
      }
    }
  }
}

// 取货操作按钮
.pickup-actions {
  display: flex;
  justify-content: center;
  gap: 60rpx;
  margin-top: 32rpx;
  padding-top: 28rpx;
  border-top: 1rpx solid rgba(196, 164, 107, 0.15);

  .action-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20rpx 36rpx;
    border-radius: $ss-radius-md;
    transition: all 0.2s ease;

    &:active {
      background-color: $ss-bg-cream;
    }

    .action-icon {
      font-size: 52rpx;
      margin-bottom: 12rpx;
    }

    .action-text {
      font-size: $ss-font-xs;
      color: $ss-text-secondary;
      font-weight: 500;
    }
  }
}

// 温馨提示 - 暖色卡片
.tips-section {
  margin: 24rpx 32rpx;
  padding: 28rpx;
  background: linear-gradient(135deg, rgba(196, 164, 107, 0.12) 0%, rgba(196, 164, 107, 0.06) 100%);
  border-radius: $ss-radius-lg;
  border: 1rpx solid rgba(196, 164, 107, 0.2);

  .tips-title {
    font-size: $ss-font-sm;
    font-weight: 600;
    color: $ss-primary-color;
    margin-bottom: 16rpx;
    display: block;
  }

  .tips-list {
    display: flex;
    flex-direction: column;
    gap: 10rpx;
  }

  .tips-item {
    font-size: $ss-font-xs;
    color: $ss-text-secondary;
    line-height: 1.7;
  }
}

// 订单信息卡片（失败状态）- 统一卡片风格
.order-card {
  margin: 0 32rpx;
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  padding: 36rpx;
  box-shadow: $ss-shadow-base;
  border: 1rpx solid rgba(196, 164, 107, 0.1);

  .order-item {
    display: flex;
    justify-content: space-between;
    padding: 14rpx 0;

    .order-label {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
    }

    .order-value {
      font-size: $ss-font-sm;
      color: $ss-text-color;
      font-weight: 500;

      &.price {
        font-weight: 600;
        color: $ss-primary-color;
      }
    }
  }

  .countdown-section {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 12rpx;
    margin-top: 28rpx;
    padding: 28rpx;
    background: linear-gradient(
      135deg,
      rgba(196, 164, 107, 0.15) 0%,
      rgba(196, 164, 107, 0.08) 100%
    );
    border-radius: $ss-radius-md;
    border: 1rpx solid rgba(196, 164, 107, 0.2);

    .countdown-icon {
      font-size: 32rpx;
    }

    .countdown-text {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
    }

    .countdown-time {
      font-size: $ss-font-lg;
      font-weight: 600;
      color: $ss-primary-color;
    }
  }
}

// 底部按钮
.bottom-actions {
  display: flex;
  gap: 24rpx;
  padding: 48rpx 32rpx;
  margin-top: auto;

  :deep(.ss-button) {
    flex: 1;
  }
}
</style>
