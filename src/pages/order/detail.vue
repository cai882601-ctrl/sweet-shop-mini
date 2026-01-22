<template>
  <view class="page">
    <!-- 顶部导航 -->
    <view class="header">
      <view class="header__content">
        <view class="back-btn" @tap="goBack">
          <text class="back-icon">‹</text>
        </view>
        <text class="title">订单详情</text>
        <view class="placeholder"></view>
      </view>
    </view>

    <scroll-view scroll-y class="scroll-content">
      <!-- 订单状态区 -->
      <view class="status-section" :class="order.status">
        <!-- 待付款 -->
        <template v-if="order.status === 'pending'">
          <text class="status-title">待付款</text>
          <text class="status-countdown">请在 {{ order.countdown }} 内完成支付</text>
          <view class="status-amount">
            <text class="label">订单金额</text>
            <text class="amount">¥{{ (order.payableAmount / 100).toFixed(2) }}</text>
          </view>
        </template>

        <!-- 待取货 -->
        <template v-else-if="order.status === 'paid'">
          <text class="status-title">待取货</text>
          <view class="pickup-code-box">
            <text class="code-label">取货码</text>
            <view class="code-digits">
              <text
                v-for="(digit, index) in order.pickupCode.split('')"
                :key="index"
                class="digit"
              >{{ digit }}</text>
            </view>
            <text class="code-hint">到店出示此码核销</text>
          </view>
          <view class="pickup-time-info">
            <text class="pickup-icon">📅</text>
            <text class="pickup-text">{{ order.pickupDateText }} {{ order.pickupPeriodText }}取货</text>
          </view>
        </template>

        <!-- 已完成 -->
        <template v-else-if="order.status === 'completed'">
          <view class="status-icon-wrap">
            <text class="status-icon success">✓</text>
          </view>
          <text class="status-title">已完成</text>
          <text class="status-desc">取货时间: {{ order.completedAt }}</text>
          <text class="status-hint">感谢您的惠顾~</text>
        </template>

        <!-- 已取消 -->
        <template v-else-if="order.status === 'cancelled'">
          <text class="status-title">已取消</text>
          <text class="status-desc">取消时间: {{ order.cancelledAt }}</text>
          <text class="status-hint">取消原因: {{ order.cancelReason || '用户主动取消' }}</text>
        </template>
      </view>

      <!-- 取货地址卡片 -->
      <view class="section store-card">
        <view class="store-info">
          <view class="store-name">
            <text class="store-icon">📍</text>
            <text class="name-text">{{ store.name }}</text>
          </view>
          <text class="store-address">{{ store.address }}</text>
          <text class="store-hours">营业时间 {{ store.businessHours }}</text>
        </view>
        <view class="store-actions">
          <view class="store-btn" @tap="copyAddress">
            <text class="btn-icon">📋</text>
            <text class="btn-text">复制地址</text>
          </view>
          <view class="store-btn primary" @tap="openNavigation">
            <text class="btn-icon">🧭</text>
            <text class="btn-text">导航</text>
          </view>
        </view>
      </view>

      <!-- 商品明细 -->
      <view class="section">
        <text class="section-title">商品明细</text>
        <view class="product-list">
          <view
            v-for="item in order.items"
            :key="item.productId"
            class="product-item"
          >
            <image class="product-image" :src="item.image" mode="aspectFill" />
            <view class="product-info">
              <text class="product-name">{{ item.productName }}</text>
              <view class="product-price-row">
                <text class="product-price">¥{{ (item.price / 100).toFixed(2) }}</text>
                <text class="product-quantity">×{{ item.quantity }}</text>
                <text class="product-subtotal">¥{{ (item.subtotal / 100).toFixed(2) }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 价格明细 -->
      <view class="section">
        <text class="section-title">价格明细</text>
        <view class="price-detail">
          <view class="price-row">
            <text class="price-label">商品金额</text>
            <text class="price-value">¥{{ (order.productAmount / 100).toFixed(2) }}</text>
          </view>
          <view class="price-row" v-if="order.couponDiscount > 0">
            <text class="price-label">优惠券({{ order.couponName }})</text>
            <text class="price-value discount">-¥{{ (order.couponDiscount / 100).toFixed(2) }}</text>
          </view>
          <view class="price-row" v-if="order.pointsDiscount > 0">
            <text class="price-label">积分抵扣({{ order.pointsUsed }}积分)</text>
            <text class="price-value discount">-¥{{ (order.pointsDiscount / 100).toFixed(2) }}</text>
          </view>
          <view class="price-divider"></view>
          <view class="price-row total">
            <text class="price-label">实付金额</text>
            <text class="price-value">¥{{ (order.payableAmount / 100).toFixed(2) }}</text>
          </view>
        </view>
      </view>

      <!-- 订单信息 -->
      <view class="section">
        <text class="section-title">订单信息</text>
        <view class="order-info">
          <view class="info-row">
            <text class="info-label">订单编号</text>
            <view class="info-value-wrap">
              <text class="info-value">{{ order.orderNo }}</text>
              <text class="copy-btn" @tap="copyOrderNo">复制</text>
            </view>
          </view>
          <view class="info-row">
            <text class="info-label">下单时间</text>
            <text class="info-value">{{ order.createdAt }}</text>
          </view>
          <view class="info-row" v-if="order.paidAt">
            <text class="info-label">支付时间</text>
            <text class="info-value">{{ order.paidAt }}</text>
          </view>
          <view class="info-row" v-if="order.paidAt">
            <text class="info-label">支付方式</text>
            <text class="info-value">微信支付</text>
          </view>
          <view class="info-row" v-if="order.remark">
            <text class="info-label">订单备注</text>
            <text class="info-value">{{ order.remark }}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <!-- 待付款 -->
      <template v-if="order.status === 'pending'">
        <view class="bottom-btn secondary" @tap="contactService">
          <text>联系客服</text>
        </view>
        <view class="bottom-btn secondary" @tap="cancelOrder">
          <text>取消订单</text>
        </view>
        <view class="bottom-btn primary" @tap="goPayment">
          <text>去支付</text>
        </view>
      </template>

      <!-- 待取货 -->
      <template v-else-if="order.status === 'paid'">
        <view class="bottom-btn secondary" @tap="contactService">
          <text>联系客服</text>
        </view>
        <view class="bottom-btn secondary" @tap="cancelOrder">
          <text>取消订单</text>
        </view>
      </template>

      <!-- 已完成/已取消 -->
      <template v-else>
        <view class="bottom-btn secondary" @tap="contactService">
          <text>联系客服</text>
        </view>
        <view class="bottom-btn primary" @tap="reorder">
          <text>再来一单</text>
        </view>
      </template>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

// Mock 订单数据 - 待取货状态
const order = ref({
  id: '1',
  orderNo: '202501210001',
  status: 'paid' as 'pending' | 'paid' | 'completed' | 'cancelled',
  pickupCode: '2867',
  pickupDateText: '明天 1月22日',
  pickupPeriodText: '下午 14:00-18:00',
  countdown: '25:30',
  items: [
    {
      productId: 'p1',
      productName: '法式拿破仑 千层酥皮配香草卡仕达',
      image: 'https://picsum.photos/200/200?random=60',
      price: 3800,
      quantity: 1,
      subtotal: 3800
    },
    {
      productId: 'p2',
      productName: '葡式蛋挞 经典原味 (6个装)',
      image: 'https://picsum.photos/200/200?random=61',
      price: 4800,
      quantity: 2,
      subtotal: 9600
    }
  ],
  productAmount: 13400,
  couponName: '满100减10',
  couponDiscount: 1000,
  pointsUsed: 500,
  pointsDiscount: 500,
  payableAmount: 11900,
  remark: '不要放冰袋',
  createdAt: '2025-01-20 15:30',
  paidAt: '2025-01-20 15:32',
  completedAt: '',
  cancelledAt: '',
  cancelReason: ''
})

// 店铺信息
const store = ref({
  name: '石狮·私房甜品',
  address: '石狮市宝盖路168号私房甜品工作室',
  phone: '13800138000',
  businessHours: '10:00-20:00',
  latitude: 24.7325,
  longitude: 118.6482
})

// 返回
function goBack() {
  uni.navigateBack()
}

// 复制订单号
function copyOrderNo() {
  uni.setClipboardData({
    data: order.value.orderNo,
    success: () => {
      uni.showToast({ title: '已复制', icon: 'success' })
    }
  })
}

// 复制地址
function copyAddress() {
  uni.setClipboardData({
    data: store.value.address,
    success: () => {
      uni.showToast({ title: '地址已复制', icon: 'success' })
    }
  })
}

// 导航
function openNavigation() {
  uni.openLocation({
    latitude: store.value.latitude,
    longitude: store.value.longitude,
    name: store.value.name,
    address: store.value.address,
    scale: 18
  })
}

// 联系客服
function contactService() {
  uni.makePhoneCall({
    phoneNumber: store.value.phone
  })
}

// 去支付
function goPayment() {
  uni.showLoading({ title: '支付中...' })
  setTimeout(() => {
    uni.hideLoading()
    order.value.status = 'paid'
    order.value.pickupCode = '2867'
    uni.showToast({ title: '支付成功', icon: 'success' })
  }, 1500)
}

// 取消订单
function cancelOrder() {
  const content = order.value.status === 'paid'
    ? '已支付订单取消后，退款将在1-3个工作日内原路返回，确定取消吗？'
    : '确定取消订单吗？'

  uni.showModal({
    title: '提示',
    content,
    success: (res) => {
      if (res.confirm) {
        order.value.status = 'cancelled'
        order.value.cancelledAt = new Date().toLocaleString()
        uni.showToast({ title: '订单已取消', icon: 'success' })
      }
    }
  })
}

// 再来一单
function reorder() {
  uni.showToast({ title: '已加入购物车', icon: 'success' })
  setTimeout(() => {
    uni.switchTab({ url: '/pages/cart/index' })
  }, 1500)
}

onMounted(() => {
  // 从页面参数获取订单ID并加载详情
  // const pages = getCurrentPages()
  // const currentPage = pages[pages.length - 1]
  // const { id } = (currentPage as any).options || {}
  // loadOrderDetail(id)
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: $ss-bg-color;
  display: flex;
  flex-direction: column;
}

// 顶部导航
.header {
  background-color: $ss-bg-white;
  padding-top: env(safe-area-inset-top);
  flex-shrink: 0;

  &__content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24rpx 32rpx;
  }

  .back-btn {
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .back-icon {
      font-size: 48rpx;
      color: $ss-text-color;
      font-weight: 300;
    }
  }

  .title {
    font-size: $ss-font-lg;
    font-weight: 600;
    color: $ss-text-color;
  }

  .placeholder {
    width: 60rpx;
  }
}

// 滚动内容
.scroll-content {
  flex: 1;
  padding-bottom: 140rpx;
}

// 订单状态区
.status-section {
  width: 100%;
  box-sizing: border-box;
  padding: 48rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;

  &.pending {
    background: linear-gradient(180deg, #fff3e0 0%, $ss-bg-color 100%);
  }

  &.paid {
    background: linear-gradient(180deg, #e3f2fd 0%, $ss-bg-color 100%);
  }

  &.completed {
    background: linear-gradient(180deg, #e8f5e9 0%, $ss-bg-color 100%);
  }

  &.cancelled {
    background: linear-gradient(180deg, #f5f5f5 0%, $ss-bg-color 100%);
  }

  .status-icon-wrap {
    margin-bottom: 16rpx;

    .status-icon {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 48rpx;

      &.success {
        background-color: #4caf50;
        color: $ss-text-white;
      }
    }
  }

  .status-title {
    font-size: 40rpx;
    font-weight: 600;
    color: $ss-text-color;
    margin-bottom: 16rpx;
  }

  .status-countdown {
    font-size: $ss-font-sm;
    color: #ff9800;
    margin-bottom: 24rpx;
  }

  .status-amount {
    display: flex;
    align-items: baseline;

    .label {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
      margin-right: 8rpx;
    }

    .amount {
      font-size: 48rpx;
      font-weight: 600;
      color: $ss-text-color;
    }
  }

  .status-desc,
  .status-hint {
    font-size: $ss-font-sm;
    color: $ss-text-secondary;
    margin-top: 8rpx;
  }
}

// 取货码
.pickup-code-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 24rpx 0;

  .code-label {
    font-size: $ss-font-sm;
    color: $ss-text-secondary;
    margin-bottom: 16rpx;
  }

  .code-digits {
    display: flex;
    gap: 16rpx;
    margin-bottom: 16rpx;

    .digit {
      width: 80rpx;
      height: 100rpx;
      background-color: $ss-bg-white;
      border: 2rpx solid #8b5a2b;
      border-radius: $ss-radius-sm;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 56rpx;
      font-weight: 600;
      color: #8b5a2b;
    }
  }

  .code-hint {
    font-size: $ss-font-xs;
    color: $ss-text-placeholder;
  }
}

.pickup-time-info {
  display: flex;
  align-items: center;
  margin-top: 16rpx;

  .pickup-icon {
    font-size: 32rpx;
    margin-right: 8rpx;
  }

  .pickup-text {
    font-size: $ss-font-sm;
    color: #8b5a2b;
  }
}

// 通用卡片
.section {
  width: 100%;
  box-sizing: border-box;
  margin: 24rpx 32rpx;
  margin-right: 32rpx;
  width: calc(100% - 64rpx);
  padding: 24rpx;
  background-color: $ss-bg-white;
  border-radius: $ss-radius-md;

  .section-title {
    font-size: $ss-font-base;
    font-weight: 500;
    color: $ss-text-color;
    margin-bottom: 20rpx;
    display: block;
  }
}

// 店铺卡片
.store-card {
  .store-info {
    margin-bottom: 24rpx;

    .store-name {
      display: flex;
      align-items: center;
      margin-bottom: 12rpx;

      .store-icon {
        font-size: 32rpx;
        margin-right: 8rpx;
      }

      .name-text {
        font-size: $ss-font-base;
        font-weight: 500;
        color: $ss-text-color;
      }
    }

    .store-address {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
      line-height: 1.5;
      margin-bottom: 8rpx;
      display: block;
    }

    .store-hours {
      font-size: $ss-font-xs;
      color: $ss-text-placeholder;
      display: block;
    }
  }

  .store-actions {
    display: flex;
    gap: 24rpx;

    .store-btn {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16rpx;
      background-color: $ss-bg-color;
      border-radius: $ss-radius-sm;

      .btn-icon {
        font-size: 32rpx;
        margin-right: 8rpx;
      }

      .btn-text {
        font-size: $ss-font-sm;
        color: $ss-text-secondary;
      }

      &.primary {
        background-color: $ss-primary-color;

        .btn-text {
          color: $ss-text-white;
        }
      }
    }
  }
}

// 商品列表
.product-list {
  .product-item {
    width: 100%;
    box-sizing: border-box;
    display: flex;
    padding: 16rpx 0;
    border-bottom: 1rpx solid $ss-border-light;

    &:last-child {
      border-bottom: none;
    }

    .product-image {
      width: 120rpx;
      height: 120rpx;
      border-radius: $ss-radius-sm;
      flex-shrink: 0;
    }

    .product-info {
      flex: 1;
      min-width: 0;
      margin-left: 20rpx;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .product-name {
        font-size: $ss-font-sm;
        color: $ss-text-color;
        line-height: 1.4;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .product-price-row {
        display: flex;
        align-items: center;
        margin-top: 12rpx;

        .product-price {
          font-size: $ss-font-sm;
          color: $ss-text-secondary;
        }

        .product-quantity {
          font-size: $ss-font-sm;
          color: $ss-text-placeholder;
          margin-left: 16rpx;
        }

        .product-subtotal {
          flex-shrink: 0;
          margin-left: auto;
          font-size: $ss-font-sm;
          font-weight: 500;
          color: $ss-text-color;
        }
      }
    }
  }
}

// 价格明细
.price-detail {
  .price-row {
    width: 100%;
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12rpx 0;

    .price-label {
      flex: 1;
      min-width: 0;
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
    }

    .price-value {
      flex-shrink: 0;
      font-size: $ss-font-sm;
      color: $ss-text-color;

      &.discount {
        color: $ss-error-color;
      }
    }

    &.total {
      padding-top: 20rpx;

      .price-label {
        font-size: $ss-font-base;
        color: $ss-text-color;
        font-weight: 500;
      }

      .price-value {
        font-size: $ss-font-lg;
        color: $ss-primary-color;
        font-weight: 600;
      }
    }
  }

  .price-divider {
    height: 1rpx;
    background-color: $ss-border-light;
    margin: 8rpx 0;
  }
}

// 订单信息
.order-info {
  .info-row {
    width: 100%;
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12rpx 0;

    .info-label {
      flex-shrink: 0;
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
    }

    .info-value-wrap {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      justify-content: flex-end;

      .info-value {
        font-size: $ss-font-sm;
        color: $ss-text-color;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .copy-btn {
        flex-shrink: 0;
        margin-left: 16rpx;
        font-size: $ss-font-xs;
        color: $ss-primary-color;
        padding: 4rpx 12rpx;
        border: 1rpx solid $ss-primary-color;
        border-radius: $ss-radius-sm;
      }
    }

    .info-value {
      flex: 1;
      min-width: 0;
      font-size: $ss-font-sm;
      color: $ss-text-color;
      text-align: right;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}

// 底部操作栏
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  padding: 20rpx 32rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background-color: $ss-bg-white;
  box-shadow: 0 -2rpx 20rpx rgba(0, 0, 0, 0.08);
  z-index: 100;

  .bottom-btn {
    flex-shrink: 0;
    padding: 16rpx 32rpx;
    border-radius: $ss-radius-sm;
    font-size: $ss-font-sm;

    &.primary {
      background-color: $ss-primary-color;
      color: $ss-text-white;
    }

    &.secondary {
      background-color: $ss-bg-color;
      color: $ss-text-secondary;
      border: 1rpx solid $ss-border-color;
    }
  }
}
</style>
