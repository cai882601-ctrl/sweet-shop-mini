<template>
  <view class="page">
    <!-- 商品图片轮播 -->
    <view class="swiper-section">
      <swiper
        class="product-swiper"
        :indicator-dots="true"
        :autoplay="false"
        :circular="true"
        indicator-color="rgba(255,255,255,0.5)"
        indicator-active-color="#FFFFFF"
      >
        <swiper-item v-for="(img, index) in product.images" :key="index">
          <image
            class="swiper-image"
            :src="img"
            mode="aspectFill"
            @tap="previewImage(index)"
          />
        </swiper-item>
      </swiper>
      <!-- 返回按钮 -->
      <view class="back-btn" @tap="goBack">
        <text class="back-icon">‹</text>
      </view>
      <!-- 分享按钮 -->
      <view class="share-btn">
        <text class="share-icon">↗</text>
      </view>
    </view>

    <!-- 价格区域 -->
    <view class="price-section">
      <view class="price-row">
        <view class="current-price">
          <text class="symbol">¥</text>
          <text class="amount">{{ priceInteger }}</text>
          <text class="decimal">.{{ priceDecimal }}</text>
        </view>
        <view class="original-price" v-if="product.originalPrice">
          ¥{{ (product.originalPrice / 100).toFixed(2) }}
        </view>
        <view class="activity-tag" v-if="product.activityTag">
          {{ product.activityTag }}
        </view>
      </view>
      <view class="member-tip" v-if="product.memberPrice">
        <text class="member-icon">👑</text>
        <text>会员价 ¥{{ (product.memberPrice / 100).toFixed(2) }}</text>
      </view>
    </view>

    <!-- 商品信息 -->
    <view class="info-section">
      <text class="product-name">{{ product.name }}</text>
      <text class="product-desc">{{ product.description }}</text>
      <view class="stats-row">
        <text class="stat-item">销量 {{ product.sales }}</text>
        <text class="stat-divider">|</text>
        <text class="stat-item">好评 {{ product.rating }}%</text>
      </view>
    </view>

    <!-- 取货信息 -->
    <view class="pickup-section">
      <view class="section-title">取货信息</view>
      <view class="pickup-item" @tap="showDatePicker">
        <text class="pickup-icon">📅</text>
        <text class="pickup-label">取货日期</text>
        <text class="pickup-value">{{ pickupDateDisplay }}</text>
        <text class="pickup-arrow">›</text>
      </view>
      <view class="pickup-item" @tap="showPeriodPicker">
        <text class="pickup-icon">🕐</text>
        <text class="pickup-label">取货时段</text>
        <text class="pickup-value">{{ pickupPeriodDisplay }}</text>
        <text class="pickup-arrow">›</text>
      </view>
      <view class="pickup-item" @tap="copyAddress">
        <text class="pickup-icon">📍</text>
        <text class="pickup-label">取货地址</text>
        <text class="pickup-value address">{{ shopAddress }}</text>
      </view>
    </view>

    <!-- 库存状态 -->
    <view class="stock-section" :class="stockStatusClass">
      <text class="stock-icon">{{ stockIcon }}</text>
      <text class="stock-text">{{ stockText }}</text>
    </view>

    <!-- 商品详情图 -->
    <view class="detail-section">
      <view class="section-title">商品详情</view>
      <view class="detail-images">
        <image
          v-for="(img, index) in product.detailImages"
          :key="index"
          :src="img"
          mode="widthFix"
          lazy-load
          class="detail-image"
        />
      </view>
    </view>

    <!-- 底部占位 -->
    <view class="bottom-placeholder"></view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="bottom-bar__left">
        <view class="action-item" @tap="toggleFavorite">
          <text class="action-icon">{{ isFavorite ? '❤️' : '🤍' }}</text>
          <text class="action-text">{{ isFavorite ? '已收藏' : '收藏' }}</text>
        </view>
        <view class="action-item" @tap="goCart">
          <text class="action-icon">🛒</text>
          <text class="action-text">购物车</text>
          <view class="cart-badge" v-if="cartCount > 0">{{ cartCount }}</view>
        </view>
      </view>
      <view class="bottom-bar__right">
        <view
          class="btn btn--secondary"
          :class="{ disabled: isSoldOut }"
          @tap="addToCart"
        >
          加入购物车
        </view>
        <view
          class="btn btn--primary"
          :class="{ disabled: isSoldOut }"
          @tap="buyNow"
        >
          立即购买
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

// 商品ID
const productId = ref('')

// Mock 商品数据
const product = ref({
  id: '1',
  name: '法式拿破仑 千层酥皮配香草卡仕达',
  description: '经典法式甜点，层层酥皮与香滑卡仕达完美结合，入口即化，甜而不腻。选用法国进口黄油，纯手工制作。',
  images: [
    'https://picsum.photos/750/750?random=10',
    'https://picsum.photos/750/750?random=11',
    'https://picsum.photos/750/750?random=12'
  ],
  detailImages: [
    'https://picsum.photos/750/500?random=20',
    'https://picsum.photos/750/600?random=21',
    'https://picsum.photos/750/400?random=22'
  ],
  price: 3800,
  originalPrice: 4500,
  memberPrice: 3200,
  activityTag: '限时8折',
  sales: 128,
  rating: 98,
  stock: 5
})

// 收藏状态
const isFavorite = ref(false)

// 购物车数量
const cartCount = ref(2)

// 取货日期
const pickupDate = ref('tomorrow')
const pickupDateDisplay = computed(() => {
  const date = new Date()
  date.setDate(date.getDate() + (pickupDate.value === 'tomorrow' ? 1 : 2))
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${pickupDate.value === 'tomorrow' ? '明天' : '后天'} ${date.getMonth() + 1}月${date.getDate()}日 (${weekdays[date.getDay()]})`
})

// 取货时段
const pickupPeriod = ref('afternoon')
const pickupPeriodDisplay = computed(() => {
  const periods: Record<string, string> = {
    morning: '上午 10:00-12:00',
    afternoon: '下午 14:00-18:00',
    evening: '晚间 18:00-20:00'
  }
  return periods[pickupPeriod.value]
})

// 店铺地址
const shopAddress = '福建省石狮市xxx路xxx号'

// 价格计算
const priceInteger = computed(() => Math.floor(product.value.price / 100))
const priceDecimal = computed(() => String(product.value.price % 100).padStart(2, '0'))

// 库存状态
const isSoldOut = computed(() => product.value.stock === 0)
const isLowStock = computed(() => product.value.stock > 0 && product.value.stock <= 10)

const stockStatusClass = computed(() => ({
  'stock--normal': !isSoldOut.value && !isLowStock.value,
  'stock--low': isLowStock.value,
  'stock--empty': isSoldOut.value
}))

const stockIcon = computed(() => {
  if (isSoldOut.value) return '😢'
  if (isLowStock.value) return '🔥'
  return '✅'
})

const stockText = computed(() => {
  if (isSoldOut.value) return '今日已售罄，请选择其他日期'
  if (isLowStock.value) return `今日剩余 ${product.value.stock} 份，即将售罄`
  return '库存充足'
})

// 页面加载
onLoad((options) => {
  if (options?.id) {
    productId.value = options.id
    // TODO: 根据 ID 获取商品详情
  }
})

// 返回
function goBack() {
  uni.navigateBack()
}

// 预览图片
function previewImage(index: number) {
  uni.previewImage({
    current: index,
    urls: product.value.images
  })
}

// 显示日期选择
function showDatePicker() {
  uni.showActionSheet({
    itemList: ['明天取货', '后天取货'],
    success: (res) => {
      pickupDate.value = res.tapIndex === 0 ? 'tomorrow' : 'dayAfter'
    }
  })
}

// 显示时段选择
function showPeriodPicker() {
  uni.showActionSheet({
    itemList: ['上午 10:00-12:00', '下午 14:00-18:00', '晚间 18:00-20:00'],
    success: (res) => {
      const periods = ['morning', 'afternoon', 'evening']
      pickupPeriod.value = periods[res.tapIndex]
    }
  })
}

// 复制地址
function copyAddress() {
  uni.setClipboardData({
    data: shopAddress,
    success: () => {
      uni.showToast({ title: '地址已复制', icon: 'success' })
    }
  })
}

// 收藏
function toggleFavorite() {
  isFavorite.value = !isFavorite.value
  uni.showToast({
    title: isFavorite.value ? '收藏成功' : '已取消收藏',
    icon: 'success'
  })
}

// 跳转购物车
function goCart() {
  uni.switchTab({ url: '/pages/cart/index' })
}

// 加入购物车
function addToCart() {
  if (isSoldOut.value) return
  uni.showToast({ title: '已加入购物车', icon: 'success' })
  cartCount.value++
}

// 立即购买
function buyNow() {
  if (isSoldOut.value) return

  // 构建商品信息参数
  const params = {
    productId: productId.value,
    quantity: 1,
    pickupDate: pickupDate.value,
    pickupPeriod: pickupPeriod.value
  }

  // 跳转确认订单页
  const queryString = Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&')

  uni.navigateTo({
    url: `/pages/order/confirm?${queryString}`
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: $ss-bg-color;
}

// 轮播图区域
.swiper-section {
  position: relative;
  width: 100%;
  height: 750rpx;

  .product-swiper {
    width: 100%;
    height: 100%;
  }

  .swiper-image {
    width: 100%;
    height: 100%;
  }

  .back-btn,
  .share-btn {
    position: absolute;
    top: calc(env(safe-area-inset-top) + 20rpx);
    width: 64rpx;
    height: 64rpx;
    background-color: rgba(0, 0, 0, 0.3);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .back-btn {
    left: 24rpx;

    .back-icon {
      color: #fff;
      font-size: 48rpx;
      font-weight: 300;
      margin-right: 4rpx;
    }
  }

  .share-btn {
    right: 24rpx;

    .share-icon {
      color: #fff;
      font-size: 36rpx;
    }
  }
}

// 价格区域
.price-section {
  background-color: $ss-bg-white;
  padding: 24rpx 32rpx;

  .price-row {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 16rpx;
  }

  .current-price {
    color: $ss-primary-color;
    font-weight: 600;

    .symbol {
      font-size: 32rpx;
    }

    .amount {
      font-size: 56rpx;
      line-height: 1;
    }

    .decimal {
      font-size: 32rpx;
    }
  }

  .original-price {
    font-size: $ss-font-base;
    color: $ss-text-placeholder;
    text-decoration: line-through;
  }

  .activity-tag {
    padding: 4rpx 12rpx;
    font-size: $ss-font-xs;
    color: $ss-text-white;
    background-color: $ss-error-color;
    border-radius: $ss-radius-sm;
  }

  .member-tip {
    display: flex;
    align-items: center;
    margin-top: 12rpx;
    font-size: $ss-font-sm;
    color: #8b5a2b;

    .member-icon {
      margin-right: 8rpx;
    }
  }
}

// 商品信息
.info-section {
  background-color: $ss-bg-white;
  padding: 24rpx 32rpx;
  margin-top: 16rpx;

  .product-name {
    display: block;
    font-size: $ss-font-lg;
    font-weight: 600;
    color: $ss-text-color;
    line-height: 1.5;
  }

  .product-desc {
    display: block;
    margin-top: 12rpx;
    font-size: $ss-font-sm;
    color: $ss-text-secondary;
    line-height: 1.6;
  }

  .stats-row {
    display: flex;
    align-items: center;
    margin-top: 16rpx;

    .stat-item {
      font-size: $ss-font-sm;
      color: $ss-text-placeholder;
    }

    .stat-divider {
      margin: 0 16rpx;
      color: $ss-border-color;
    }
  }
}

// 取货信息
.pickup-section {
  background-color: $ss-bg-white;
  padding: 24rpx 32rpx;
  margin-top: 16rpx;

  .section-title {
    font-size: $ss-font-base;
    font-weight: 500;
    color: $ss-text-color;
    margin-bottom: 16rpx;
  }

  .pickup-item {
    display: flex;
    align-items: center;
    padding: 20rpx 0;
    border-bottom: 1rpx solid $ss-border-light;

    &:last-child {
      border-bottom: none;
    }

    .pickup-icon {
      font-size: 36rpx;
      margin-right: 16rpx;
    }

    .pickup-label {
      font-size: $ss-font-base;
      color: $ss-text-secondary;
      width: 140rpx;
    }

    .pickup-value {
      flex: 1;
      font-size: $ss-font-base;
      color: $ss-text-color;

      &.address {
        font-size: $ss-font-sm;
      }
    }

    .pickup-arrow {
      font-size: 28rpx;
      color: $ss-text-placeholder;
    }
  }
}

// 库存状态
.stock-section {
  display: flex;
  align-items: center;
  padding: 20rpx 32rpx;
  margin-top: 16rpx;
  background-color: $ss-bg-white;

  .stock-icon {
    font-size: 32rpx;
    margin-right: 12rpx;
  }

  .stock-text {
    font-size: $ss-font-base;
  }

  &.stock--normal {
    .stock-text {
      color: $ss-success-color;
    }
  }

  &.stock--low {
    background-color: #fff8f0;

    .stock-text {
      color: $ss-warning-color;
      font-weight: 500;
    }
  }

  &.stock--empty {
    .stock-text {
      color: $ss-text-placeholder;
    }
  }
}

// 商品详情
.detail-section {
  background-color: $ss-bg-white;
  padding: 24rpx 32rpx;
  margin-top: 16rpx;

  .section-title {
    font-size: $ss-font-base;
    font-weight: 500;
    color: $ss-text-color;
    margin-bottom: 16rpx;
  }

  .detail-images {
    .detail-image {
      width: 100%;
      display: block;
    }
  }
}

// 底部占位
.bottom-placeholder {
  height: 140rpx;
}

// 底部操作栏
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  background-color: $ss-bg-white;
  box-shadow: 0 -2rpx 20rpx rgba(0, 0, 0, 0.05);

  &__left {
    display: flex;
    align-items: center;

    .action-item {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0 24rpx;

      .action-icon {
        font-size: 44rpx;
      }

      .action-text {
        font-size: $ss-font-xs;
        color: $ss-text-secondary;
        margin-top: 4rpx;
      }

      .cart-badge {
        position: absolute;
        top: -8rpx;
        right: 8rpx;
        min-width: 32rpx;
        height: 32rpx;
        padding: 0 8rpx;
        font-size: 20rpx;
        color: $ss-text-white;
        background-color: $ss-error-color;
        border-radius: 16rpx;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }
  }

  &__right {
    flex: 1;
    display: flex;
    gap: 16rpx;
    margin-left: 24rpx;

    .btn {
      flex: 1;
      height: 80rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: $ss-font-base;
      font-weight: 500;
      border-radius: $ss-radius-full;

      &--secondary {
        background-color: rgba($ss-primary-color, 0.1);
        color: $ss-primary-color;
      }

      &--primary {
        background-color: $ss-primary-color;
        color: $ss-text-white;
      }

      &.disabled {
        opacity: 0.5;
        pointer-events: none;
      }
    }
  }
}
</style>
