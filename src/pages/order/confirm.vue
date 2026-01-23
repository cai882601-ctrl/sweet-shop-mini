<template>
  <view class="page">
    <!-- 顶部导航 -->
    <view class="header">
      <view class="header__content">
        <view class="back-btn" @tap="goBack">
          <text class="back-icon">‹</text>
        </view>
        <text class="title">确认订单</text>
        <view class="placeholder"></view>
      </view>
    </view>

    <scroll-view scroll-y class="scroll-content">
      <!-- 取货信息卡片 -->
      <view class="section pickup-card">
        <view class="pickup-item">
          <text class="pickup-icon">📅</text>
          <text class="pickup-label">取货日期</text>
          <text class="pickup-value">{{ pickupDateDisplay }}</text>
        </view>
        <view class="pickup-item">
          <text class="pickup-icon">🕐</text>
          <text class="pickup-label">取货时段</text>
          <text class="pickup-value">{{ pickupPeriodText }}</text>
        </view>
        <view class="pickup-item">
          <text class="pickup-icon">📍</text>
          <text class="pickup-label">取货地址</text>
          <text class="pickup-value address">{{ shopAddress }}</text>
        </view>
        <view class="modify-btn" @tap="showPickupPopup">
          <text>修改</text>
        </view>
      </view>

      <!-- 商品清单 -->
      <view class="section product-list">
        <view class="section-title">商品清单</view>
        <view v-for="item in orderItems" :key="item.id" class="product-item">
          <image class="product-image" :src="item.image" mode="aspectFill" />
          <view class="product-info">
            <text class="product-name">{{ item.name }}</text>
            <view class="product-price-row">
              <SsPrice :value="item.price" size="small" />
              <text class="product-quantity">× {{ item.quantity }}</text>
              <text class="product-subtotal">
                ¥{{ ((item.price * item.quantity) / 100).toFixed(2) }}
              </text>
            </view>
          </view>
        </view>
        <view class="product-summary">
          <text>共 {{ totalQuantity }} 件商品</text>
          <text class="summary-price">小计 ¥{{ (productAmount / 100).toFixed(2) }}</text>
        </view>
      </view>

      <!-- 优惠券选择 -->
      <view class="section coupon-section" @tap="showCouponPopup">
        <view class="section-left">
          <text class="section-icon">🎫</text>
          <text class="section-label">优惠券</text>
        </view>
        <view class="section-right">
          <template v-if="selectedCoupon">
            <text class="coupon-discount">-¥{{ (selectedCoupon.discount / 100).toFixed(2) }}</text>
            <text class="coupon-name">{{ selectedCoupon.name }}</text>
          </template>
          <template v-else-if="availableCoupons.length > 0">
            <text class="coupon-available">{{ availableCoupons.length }}张可用</text>
          </template>
          <template v-else>
            <text class="coupon-none">暂无可用</text>
          </template>
          <text class="arrow">›</text>
        </view>
      </view>

      <!-- 积分抵扣 -->
      <view class="section points-section">
        <view class="section-left">
          <text class="section-icon">💰</text>
          <text class="section-label">积分抵扣</text>
        </view>
        <view class="section-right">
          <text class="points-info">
            可用 {{ availablePoints }} 积分，抵扣 ¥{{ maxPointsDeduction.toFixed(2) }}
          </text>
          <switch
            :checked="usePoints"
            :disabled="availablePoints === 0"
            color="#8B4513"
            @change="togglePoints"
          />
        </view>
      </view>

      <!-- 订单备注 -->
      <view class="section remark-section">
        <view class="section-left">
          <text class="section-icon">📝</text>
          <text class="section-label">订单备注</text>
        </view>
        <view class="remark-content">
          <view class="remark-tags">
            <view
              v-for="tag in remarkTags"
              :key="tag"
              class="remark-tag"
              :class="{ active: selectedRemarkTags.includes(tag) }"
              @tap="toggleRemarkTag(tag)"
            >
              {{ tag }}
            </view>
          </view>
          <textarea
            v-model="remark"
            class="remark-input"
            placeholder="其他备注（选填，最多100字）"
            maxlength="100"
            :auto-height="true"
          />
        </view>
      </view>

      <!-- 价格明细 -->
      <view class="section price-detail">
        <view class="section-title">价格明细</view>
        <view class="price-row">
          <text class="price-label">商品金额</text>
          <text class="price-value">¥{{ (productAmount / 100).toFixed(2) }}</text>
        </view>
        <view v-if="couponDiscount > 0" class="price-row">
          <text class="price-label">优惠券</text>
          <text class="price-value discount">-¥{{ (couponDiscount / 100).toFixed(2) }}</text>
        </view>
        <view v-if="pointsDiscount > 0" class="price-row">
          <text class="price-label">积分抵扣</text>
          <text class="price-value discount">-¥{{ (pointsDiscount / 100).toFixed(2) }}</text>
        </view>
        <view class="price-divider"></view>
        <view class="price-row total">
          <text class="price-label">实付金额</text>
          <text class="price-value">¥{{ (payableAmount / 100).toFixed(2) }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- 底部支付栏 -->
    <view class="bottom-bar">
      <view class="bottom-bar__left">
        <text class="total-label">合计:</text>
        <SsPrice :value="payableAmount" size="large" />
      </view>
      <view class="bottom-bar__right">
        <SsButton type="primary" size="large" @click="submitOrder">提交订单</SsButton>
      </view>
    </view>

    <!-- 取货信息弹窗 -->
    <view v-if="pickupPopupVisible" class="popup-mask" @tap="hidePickupPopup">
      <view class="popup-content" @tap.stop>
        <view class="popup-header">
          <text class="popup-title">修改取货信息</text>
          <text class="popup-close" @tap="hidePickupPopup">×</text>
        </view>
        <view class="popup-body">
          <view class="popup-section">
            <text class="popup-label">取货日期</text>
            <view class="popup-options">
              <view
                class="popup-option"
                :class="{ active: tempPickupDate === 'tomorrow' }"
                @tap="tempPickupDate = 'tomorrow'"
              >
                明天 {{ tomorrowDisplay }}
              </view>
              <view
                class="popup-option"
                :class="{ active: tempPickupDate === 'dayAfter' }"
                @tap="tempPickupDate = 'dayAfter'"
              >
                后天 {{ dayAfterDisplay }}
              </view>
            </view>
          </view>
          <view class="popup-section">
            <text class="popup-label">取货时段</text>
            <view class="popup-options">
              <view
                v-for="period in periods"
                :key="period.value"
                class="popup-option"
                :class="{ active: tempPickupPeriod === period.value }"
                @tap="tempPickupPeriod = period.value"
              >
                {{ period.label }}
              </view>
            </view>
          </view>
        </view>
        <view class="popup-footer">
          <SsButton type="primary" block @click="confirmPickup">确定修改</SsButton>
        </view>
      </view>
    </view>

    <!-- 优惠券选择弹窗 -->
    <view v-if="couponPopupVisible" class="popup-mask" @tap="hideCouponPopup">
      <view class="popup-content coupon-popup" @tap.stop>
        <view class="popup-header">
          <text class="popup-title">选择优惠券</text>
          <text class="popup-action" @tap="clearCoupon">不使用</text>
        </view>
        <scroll-view scroll-y class="coupon-list">
          <view v-if="availableCoupons.length > 0" class="coupon-group">
            <text class="coupon-group-title">可用优惠券 ({{ availableCoupons.length }})</text>
            <view
              v-for="coupon in availableCoupons"
              :key="coupon.id"
              class="coupon-item"
              :class="{ selected: selectedCoupon?.id === coupon.id }"
              @tap="selectCoupon(coupon)"
            >
              <view class="coupon-left">
                <text class="coupon-amount">¥{{ (coupon.discount / 100).toFixed(0) }}</text>
                <text class="coupon-condition">{{ coupon.condition }}</text>
              </view>
              <view class="coupon-right">
                <text class="coupon-title">{{ coupon.name }}</text>
                <text class="coupon-expire">{{ coupon.expireText }}</text>
              </view>
              <view v-if="selectedCoupon?.id === coupon.id" class="coupon-check">
                <text>✓</text>
              </view>
            </view>
          </view>
          <view v-if="unavailableCoupons.length > 0" class="coupon-group">
            <text class="coupon-group-title">不可用优惠券 ({{ unavailableCoupons.length }})</text>
            <view
              v-for="coupon in unavailableCoupons"
              :key="coupon.id"
              class="coupon-item disabled"
            >
              <view class="coupon-left">
                <text class="coupon-amount">¥{{ (coupon.discount / 100).toFixed(0) }}</text>
                <text class="coupon-condition">{{ coupon.condition }}</text>
              </view>
              <view class="coupon-right">
                <text class="coupon-title">{{ coupon.name }}</text>
                <text class="coupon-reason">{{ coupon.unavailableReason }}</text>
              </view>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import SsPrice from '@/components/common/Price/index.vue'
import SsButton from '@/components/common/Button/index.vue'

// 类型定义
interface OrderItem {
  id: string
  productId: string
  name: string
  image: string
  price: number
  quantity: number
}

interface Coupon {
  id: string
  name: string
  discount: number
  condition: string
  minAmount: number
  expireText: string
  unavailableReason?: string
}

// Mock 订单商品数据
const orderItems = ref<OrderItem[]>([
  {
    id: '1',
    productId: 'p1',
    name: '法式拿破仑 千层酥皮配香草卡仕达',
    image: 'https://picsum.photos/200/200?random=30',
    price: 3800,
    quantity: 1
  },
  {
    id: '2',
    productId: 'p2',
    name: '葡式蛋挞 经典原味 (6个装)',
    image: 'https://picsum.photos/200/200?random=31',
    price: 4800,
    quantity: 2
  }
])

// 取货信息
const pickupDate = ref('tomorrow')
const pickupPeriod = ref<'morning' | 'afternoon' | 'evening'>('afternoon')
const shopAddress = ref('石狮市宝盖路168号私房甜品工作室')

// 页面加载时接收参数
onLoad(options => {
  // 从商品详情页立即购买跳转过来
  if (options?.productId) {
    // TODO: 根据productId获取商品信息，这里使用Mock数据
    const product = {
      id: '1',
      productId: options.productId,
      name: '法式拿破仑 千层酥皮配香草卡仕达',
      image: 'https://picsum.photos/200/200?random=30',
      price: 3800,
      quantity: parseInt(options.quantity || '1')
    }

    // 替换订单商品列表为单个商品
    orderItems.value = [product]

    // 更新取货信息
    if (options.pickupDate) {
      pickupDate.value = options.pickupDate
    }
    if (options.pickupPeriod) {
      pickupPeriod.value = options.pickupPeriod as 'morning' | 'afternoon' | 'evening'
    }
  }
  // 从购物车跳转过来的商品已经在orderItems中定义
})

const periods = [
  { value: 'morning', label: '上午 10:00-12:00' },
  { value: 'afternoon', label: '下午 14:00-18:00' },
  { value: 'evening', label: '晚间 18:00-20:00' }
]

// 计算日期显示
const getDateDisplay = (offset: number) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${date.getMonth() + 1}月${date.getDate()}日(${weekdays[date.getDay()]})`
}

const tomorrowDisplay = computed(() => getDateDisplay(1))
const dayAfterDisplay = computed(() => getDateDisplay(2))

const pickupDateDisplay = computed(() => {
  const offset = pickupDate.value === 'tomorrow' ? 1 : 2
  return `${pickupDate.value === 'tomorrow' ? '明天' : '后天'} ${getDateDisplay(offset)}`
})

const pickupPeriodText = computed(() => {
  const period = periods.find(p => p.value === pickupPeriod.value)
  return period ? period.label : ''
})

// 取货弹窗
const pickupPopupVisible = ref(false)
const tempPickupDate = ref('tomorrow')
const tempPickupPeriod = ref<'morning' | 'afternoon' | 'evening'>('afternoon')

function showPickupPopup() {
  tempPickupDate.value = pickupDate.value
  tempPickupPeriod.value = pickupPeriod.value
  pickupPopupVisible.value = true
}

function hidePickupPopup() {
  pickupPopupVisible.value = false
}

function confirmPickup() {
  pickupDate.value = tempPickupDate.value
  pickupPeriod.value = tempPickupPeriod.value as 'morning' | 'afternoon' | 'evening'
  hidePickupPopup()
}

// 优惠券
const selectedCoupon = ref<Coupon | null>(null)
const couponPopupVisible = ref(false)

// Mock 优惠券数据
const availableCoupons = ref<Coupon[]>([
  {
    id: 'c1',
    name: '满100减10',
    discount: 1000,
    condition: '满100元可用',
    minAmount: 10000,
    expireText: '1月31日到期'
  },
  {
    id: 'c2',
    name: '新人9折券',
    discount: 1340, // 商品金额134元的10%
    condition: '新人专享',
    minAmount: 0,
    expireText: '2月15日到期'
  }
])

const unavailableCoupons = ref<Coupon[]>([
  {
    id: 'c3',
    name: '满200减30',
    discount: 3000,
    condition: '满200元可用',
    minAmount: 20000,
    expireText: '2月28日到期',
    unavailableReason: '未满200元'
  }
])

function showCouponPopup() {
  couponPopupVisible.value = true
}

function hideCouponPopup() {
  couponPopupVisible.value = false
}

function selectCoupon(coupon: Coupon) {
  selectedCoupon.value = coupon
  hideCouponPopup()
}

function clearCoupon() {
  selectedCoupon.value = null
  hideCouponPopup()
}

// 积分
const availablePoints = ref(500)
const usePoints = ref(false)

// 积分抵扣规则：100积分=1元，最多抵扣订单20%
const maxPointsDeduction = computed(() => {
  const pointsValue = availablePoints.value / 100 // 积分可抵扣金额
  const maxDeduction = (productAmount.value * 0.2) / 100 // 最多抵扣20%
  return Math.min(pointsValue, maxDeduction)
})

// Switch 事件类型
interface SwitchChangeEvent {
  detail: {
    value: boolean
  }
}

function togglePoints(e: SwitchChangeEvent) {
  usePoints.value = e.detail.value
}

// 订单备注
const remark = ref('')
const remarkTags = ['不要放冰袋', '多放点糖', '少放点奶油', '需要餐具']
const selectedRemarkTags = ref<string[]>([])

function toggleRemarkTag(tag: string) {
  const index = selectedRemarkTags.value.indexOf(tag)
  if (index > -1) {
    selectedRemarkTags.value.splice(index, 1)
  } else {
    selectedRemarkTags.value.push(tag)
  }
}

// 价格计算
const totalQuantity = computed(() => {
  return orderItems.value.reduce((sum, item) => sum + item.quantity, 0)
})

const productAmount = computed(() => {
  return orderItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const couponDiscount = computed(() => {
  return selectedCoupon.value ? selectedCoupon.value.discount : 0
})

const pointsDiscount = computed(() => {
  return usePoints.value ? Math.round(maxPointsDeduction.value * 100) : 0
})

const payableAmount = computed(() => {
  const amount = productAmount.value - couponDiscount.value - pointsDiscount.value
  return Math.max(amount, 0)
})

// 提交订单
function submitOrder() {
  // TODO: 组合备注并提交到API
  // const fullRemark = [...selectedRemarkTags.value, remark.value].filter(Boolean).join('；')

  uni.showLoading({ title: '提交中...' })

  // 模拟提交订单并支付
  setTimeout(() => {
    uni.hideLoading()
    // 跳转支付结果页（模拟支付成功）
    uni.redirectTo({
      url: `/pages/order/result?orderId=ORD${Date.now()}&status=success`
    })
  }, 1500)
}

// 返回
function goBack() {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: $ss-bg-color;
  display: flex;
  flex-direction: column;
}

// 顶部导航 - 暖色渐变
.header {
  background: linear-gradient(180deg, $ss-bg-cream 0%, $ss-bg-color 100%);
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

// 滚动内容区
.scroll-content {
  flex: 1;
  padding-bottom: 160rpx;
}

// 通用卡片样式 - 统一圆角和阴影
.section {
  margin: 24rpx 32rpx;
  padding: 28rpx;
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  box-shadow: $ss-shadow-sm;
  border: 1rpx solid rgba(196, 164, 107, 0.1);

  .section-title {
    font-size: $ss-font-base;
    font-weight: 600;
    color: $ss-text-color;
    margin-bottom: 20rpx;
  }
}

// 取货信息卡片
.pickup-card {
  position: relative;

  .pickup-item {
    display: flex;
    align-items: flex-start;
    padding: 16rpx 0;

    .pickup-icon {
      font-size: 36rpx;
      margin-right: 16rpx;
    }

    .pickup-label {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
      width: 120rpx;
      flex-shrink: 0;
    }

    .pickup-value {
      flex: 1;
      font-size: $ss-font-sm;
      color: $ss-text-color;
      font-weight: 500;

      &.address {
        font-size: $ss-font-xs;
        font-weight: 400;
      }
    }
  }

  .modify-btn {
    position: absolute;
    top: 28rpx;
    right: 28rpx;
    padding: 10rpx 24rpx;
    background: linear-gradient(135deg, $ss-bg-cream 0%, $ss-primary-light 100%);
    border-radius: 24rpx;
    border: 1rpx solid rgba(196, 164, 107, 0.3);

    text {
      font-size: $ss-font-xs;
      color: $ss-primary-color;
      font-weight: 500;
    }
  }
}

// 商品清单
.product-list {
  .product-item {
    display: flex;
    padding: 20rpx 0;
    border-bottom: 1rpx solid rgba(196, 164, 107, 0.12);

    &:last-of-type {
      border-bottom: none;
    }

    .product-image {
      width: 140rpx;
      height: 140rpx;
      border-radius: $ss-radius-md;
      flex-shrink: 0;
      box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
    }

    .product-info {
      flex: 1;
      margin-left: 20rpx;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .product-name {
        font-size: $ss-font-sm;
        color: $ss-text-color;
        line-height: 1.5;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
      }

      .product-price-row {
        display: flex;
        align-items: center;
        margin-top: 12rpx;

        .product-quantity {
          margin-left: 16rpx;
          font-size: $ss-font-sm;
          color: $ss-primary-color;
          font-weight: 500;
        }

        .product-subtotal {
          margin-left: auto;
          font-size: $ss-font-base;
          color: $ss-primary-color;
          font-weight: 600;
        }
      }
    }
  }

  .product-summary {
    display: flex;
    justify-content: space-between;
    padding-top: 20rpx;
    margin-top: 8rpx;
    border-top: 1rpx solid rgba(196, 164, 107, 0.15);
    font-size: $ss-font-sm;
    color: $ss-text-secondary;

    .summary-price {
      color: $ss-primary-color;
      font-weight: 600;
    }
  }
}

// 优惠券/积分行
.coupon-section,
.points-section {
  display: flex;
  align-items: center;
  justify-content: space-between;

  .section-left {
    display: flex;
    align-items: center;

    .section-icon {
      font-size: 36rpx;
      margin-right: 12rpx;
    }

    .section-label {
      font-size: $ss-font-base;
      color: $ss-text-color;
      font-weight: 500;
    }
  }

  .section-right {
    display: flex;
    align-items: center;

    .arrow {
      margin-left: 8rpx;
      font-size: 32rpx;
      color: rgba(196, 164, 107, 0.5);
    }
  }
}

.coupon-section {
  .coupon-discount {
    font-size: $ss-font-base;
    color: $ss-primary-color;
    font-weight: 600;
    margin-right: 8rpx;
  }

  .coupon-name {
    font-size: $ss-font-xs;
    color: $ss-text-secondary;
  }

  .coupon-available {
    font-size: $ss-font-sm;
    color: $ss-primary-color;
    font-weight: 500;
  }

  .coupon-none {
    font-size: $ss-font-sm;
    color: $ss-text-placeholder;
  }
}

.points-section {
  .points-info {
    font-size: $ss-font-sm;
    color: $ss-text-secondary;
    margin-right: 16rpx;
  }
}

// 订单备注
.remark-section {
  .section-left {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;

    .section-icon {
      font-size: 36rpx;
      margin-right: 12rpx;
    }

    .section-label {
      font-size: $ss-font-base;
      color: $ss-text-color;
      font-weight: 500;
    }
  }

  .remark-content {
    .remark-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 16rpx;
      margin-bottom: 20rpx;

      .remark-tag {
        padding: 14rpx 28rpx;
        font-size: $ss-font-xs;
        color: $ss-text-secondary;
        background: linear-gradient(135deg, $ss-bg-color 0%, $ss-bg-cream 100%);
        border-radius: 24rpx;
        border: 1rpx solid transparent;
        transition: all 0.2s ease;

        &.active {
          color: $ss-primary-color;
          background: linear-gradient(135deg, $ss-bg-cream 0%, $ss-primary-light 100%);
          border-color: rgba(196, 164, 107, 0.4);
          font-weight: 500;
        }
      }
    }

    .remark-input {
      width: 100%;
      min-height: 100rpx;
      padding: 20rpx;
      font-size: $ss-font-sm;
      color: $ss-text-color;
      background: linear-gradient(135deg, $ss-bg-color 0%, $ss-bg-cream 100%);
      border-radius: $ss-radius-md;
      border: 1rpx solid rgba(196, 164, 107, 0.15);
      box-sizing: border-box;

      &:focus {
        border-color: rgba(196, 164, 107, 0.4);
      }
    }
  }
}

// 价格明细
.price-detail {
  .price-row {
    display: flex;
    justify-content: space-between;
    padding: 14rpx 0;

    .price-label {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
    }

    .price-value {
      font-size: $ss-font-sm;
      color: $ss-text-color;

      &.discount {
        color: #6b8e5b;
        font-weight: 500;
      }
    }

    &.total {
      padding-top: 24rpx;

      .price-label {
        font-size: $ss-font-base;
        color: $ss-text-color;
        font-weight: 600;
      }

      .price-value {
        font-size: 40rpx;
        color: $ss-primary-color;
        font-weight: 700;
      }
    }
  }

  .price-divider {
    height: 1rpx;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(196, 164, 107, 0.3) 50%,
      transparent 100%
    );
    margin: 8rpx 0;
  }
}

// 底部支付栏
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24rpx;
  padding-bottom: env(safe-area-inset-bottom);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, #fff 100%);
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.08);
  backdrop-filter: blur(20px);
  z-index: 100;

  &__left {
    display: flex;
    align-items: baseline;

    .total-label {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
      margin-right: 8rpx;
    }
  }

  &__right {
    flex-shrink: 0;
  }
}

// 弹窗遮罩
.popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.popup-content {
  width: 100%;
  background: linear-gradient(180deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg $ss-radius-lg 0 0;
  max-height: 80vh;

  .popup-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 32rpx;
    border-bottom: 1rpx solid rgba(196, 164, 107, 0.15);

    .popup-title {
      font-size: $ss-font-lg;
      font-weight: 600;
      color: $ss-text-color;
    }

    .popup-close {
      font-size: 48rpx;
      color: $ss-text-placeholder;
      line-height: 1;
    }

    .popup-action {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
    }
  }

  .popup-body {
    padding: 32rpx;

    .popup-section {
      margin-bottom: 32rpx;

      &:last-child {
        margin-bottom: 0;
      }

      .popup-label {
        font-size: $ss-font-sm;
        color: $ss-text-secondary;
        margin-bottom: 16rpx;
        display: block;
      }

      .popup-options {
        display: flex;
        flex-wrap: wrap;
        gap: 16rpx;

        .popup-option {
          flex: 1;
          min-width: 200rpx;
          padding: 24rpx;
          font-size: $ss-font-sm;
          color: $ss-text-color;
          background: linear-gradient(135deg, $ss-bg-color 0%, $ss-bg-cream 100%);
          border-radius: $ss-radius-md;
          text-align: center;
          border: 2rpx solid transparent;
          transition: all 0.2s ease;

          &.active {
            color: $ss-primary-color;
            background: linear-gradient(135deg, $ss-bg-cream 0%, $ss-primary-light 100%);
            border-color: rgba(196, 164, 107, 0.4);
            font-weight: 500;
          }
        }
      }
    }
  }

  .popup-footer {
    padding: 24rpx 32rpx;
    padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  }
}

// 优惠券弹窗
.coupon-popup {
  .coupon-list {
    max-height: 60vh;
    padding: 24rpx;
  }

  .coupon-group {
    margin-bottom: 32rpx;

    &:last-child {
      margin-bottom: 0;
    }

    .coupon-group-title {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
      margin-bottom: 16rpx;
      display: block;
    }
  }

  .coupon-item {
    display: flex;
    align-items: center;
    padding: 24rpx;
    background: linear-gradient(135deg, $ss-bg-color 0%, $ss-bg-cream 100%);
    border-radius: $ss-radius-lg;
    margin-bottom: 16rpx;
    position: relative;
    border: 2rpx solid transparent;
    transition: all 0.2s ease;

    &.selected {
      border-color: rgba(196, 164, 107, 0.4);
      background: linear-gradient(135deg, $ss-bg-cream 0%, $ss-primary-light 100%);
    }

    &.disabled {
      opacity: 0.5;
    }

    .coupon-left {
      width: 140rpx;
      text-align: center;
      border-right: 1rpx dashed rgba(196, 164, 107, 0.3);
      padding-right: 24rpx;
      margin-right: 24rpx;

      .coupon-amount {
        font-size: 48rpx;
        font-weight: 700;
        color: $ss-primary-color;
        display: block;
      }

      .coupon-condition {
        font-size: $ss-font-xs;
        color: $ss-text-placeholder;
      }
    }

    .coupon-right {
      flex: 1;

      .coupon-title {
        font-size: $ss-font-base;
        color: $ss-text-color;
        font-weight: 500;
        display: block;
        margin-bottom: 8rpx;
      }

      .coupon-expire {
        font-size: $ss-font-xs;
        color: $ss-text-placeholder;
      }

      .coupon-reason {
        font-size: $ss-font-xs;
        color: $ss-warning-color;
      }
    }

    .coupon-check {
      width: 44rpx;
      height: 44rpx;
      background: $ss-gradient-primary;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2rpx 8rpx rgba(196, 164, 107, 0.4);

      text {
        color: $ss-text-white;
        font-size: 28rpx;
        font-weight: 600;
      }
    }
  }
}
</style>
