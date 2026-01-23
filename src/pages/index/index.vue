<template>
  <view class="page">
    <!-- 英雄区域 - 大象厨房场景 -->
    <view class="hero-section">
      <image
        class="hero-bg"
        src="/static/images/brand/elephant-kitchen-scene.png"
        mode="aspectFill"
      />
      <view class="hero-overlay">
        <view class="brand-info">
          <text class="brand-title">石狮·私房甜品</text>
          <text class="brand-slogan">每一份都是今日新鲜制作</text>
        </view>
      </view>
      <!-- 消息按钮 -->
      <view class="msg-btn" @tap="goToMessages">
        <text class="msg-icon">🔔</text>
        <view v-if="unreadCount > 0" class="msg-badge">
          {{ unreadCount > 99 ? '99+' : unreadCount }}
        </view>
      </view>
    </view>

    <!-- 快捷入口卡片 - 与背景交界处 -->
    <view class="quick-actions">
      <view class="action-card" @tap="goToMenu">
        <text class="action-icon">🛍️</text>
        <text class="action-text">门店自提</text>
        <text class="action-subtitle">PICK UP</text>
      </view>
      <view class="action-card" @tap="goToMenu">
        <text class="action-icon">📖</text>
        <text class="action-text">查看菜单</text>
        <text class="action-subtitle">MENU</text>
      </view>
    </view>

    <!-- 取货日期选择 -->
    <view class="date-section">
      <text class="date-label">📅 生日蛋糕预定</text>
      <view class="date-selector">
        <view
          class="date-option"
          :class="{ active: pickupDate === 'tomorrow' }"
          @tap="selectDate('tomorrow')"
        >
          <text class="date-option-text">明天取货</text>
          <text class="date-option-date">{{ tomorrowDate }}</text>
        </view>
        <view
          class="date-option"
          :class="{ active: pickupDate === 'dayAfter' }"
          @tap="selectDate('dayAfter')"
        >
          <text class="date-option-text">后天取货</text>
          <text class="date-option-date">{{ dayAfterDate }}</text>
        </view>
      </view>
    </view>

    <!-- 分类导航 -->
    <view class="category-section">
      <scroll-view scroll-x class="category-scroll" :show-scrollbar="false">
        <view class="category-list">
          <view
            v-for="item in categories"
            :key="item.id"
            class="category-item"
            :class="{ active: currentCategory === item.id }"
            @tap="selectCategory(item.id)"
          >
            <text class="category-name">{{ item.name }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 商品列表 -->
    <view class="product-section">
      <view v-if="products.length > 0" class="product-grid">
        <view v-for="item in filteredProducts" :key="item.id" class="product-item">
          <ProductCard :product="item" @click="goProductDetail" @add-cart="addToCart" />
        </view>
      </view>

      <!-- 空状态 -->
      <view v-else class="empty-wrapper">
        <SsEmpty
          type="default"
          text="今日商品已售罄"
          hint="明天早点来哦~"
          :show-action="true"
          action-text="查看其他日期"
          @action="showDatePicker"
        />
      </view>
    </view>

    <!-- 自定义TabBar -->
    <TabBar current="/pages/index/index" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import ProductCard from '@/components/business/ProductCard/index.vue'
import SsEmpty from '@/components/common/Empty/index.vue'
import TabBar from '@/components/common/TabBar/index.vue'

// 商品类型
interface Product {
  id: string
  name: string
  image: string
  price: number
  originalPrice?: number
  stock: number
  tag?: string
  categoryId: string
}

// 未读消息数
const unreadCount = ref(2)

// 取货日期
const pickupDate = ref('tomorrow')

// 计算明天和后天的日期
const tomorrowDate = computed(() => {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return `${date.getMonth() + 1}/${date.getDate()}`
})

const dayAfterDate = computed(() => {
  const date = new Date()
  date.setDate(date.getDate() + 2)
  return `${date.getMonth() + 1}/${date.getDate()}`
})

// 分类数据
const categories = ref([
  { id: 'all', name: '全部' },
  { id: 'tart', name: '蛋挞' },
  { id: 'napoleon', name: '拿破仑' },
  { id: 'croissant', name: '可颂' },
  { id: 'cake', name: '蛋糕' }
])
const currentCategory = ref('all')

// Mock 商品数据
const products = ref([
  {
    id: '1',
    name: '葡式蛋挞 经典原味',
    image: 'https://images.unsplash.com/photo-1558326567-98ae2405596b?w=400&q=80',
    price: 800,
    originalPrice: undefined,
    stock: 12,
    tag: '热销',
    categoryId: 'tart'
  },
  {
    id: '2',
    name: '法式拿破仑 千层酥皮配香草卡仕达',
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80',
    price: 3800,
    originalPrice: 4500,
    stock: 5,
    tag: '招牌',
    categoryId: 'napoleon'
  },
  {
    id: '3',
    name: '原味可颂 法式黄油香',
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80',
    price: 1500,
    originalPrice: undefined,
    stock: 8,
    tag: undefined,
    categoryId: 'croissant'
  },
  {
    id: '4',
    name: '巧克力熔岩蛋挞',
    image: 'https://images.unsplash.com/photo-1587241321921-91a834d82ccf?w=400&q=80',
    price: 1000,
    originalPrice: undefined,
    stock: 3,
    tag: '新品',
    categoryId: 'tart'
  },
  {
    id: '5',
    name: '草莓拿破仑 当季新鲜草莓',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&q=80',
    price: 4200,
    originalPrice: undefined,
    stock: 0,
    tag: undefined,
    categoryId: 'napoleon'
  },
  {
    id: '6',
    name: '杏仁可颂 酥脆杏仁片',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80',
    price: 1800,
    originalPrice: 2200,
    stock: 15,
    tag: undefined,
    categoryId: 'croissant'
  }
])

// 过滤后的商品列表
const filteredProducts = computed(() => {
  if (currentCategory.value === 'all') {
    return products.value
  }
  return products.value.filter(p => p.categoryId === currentCategory.value)
})

// 选择日期
function selectDate(date: string) {
  pickupDate.value = date
}

// 选择分类
function selectCategory(id: string) {
  currentCategory.value = id
}

// 显示日期选择器
function showDatePicker() {
  uni.showActionSheet({
    itemList: ['明天取货', '后天取货'],
    success: res => {
      pickupDate.value = res.tapIndex === 0 ? 'tomorrow' : 'dayAfter'
    }
  })
}

// 跳转菜单（滚动到商品区域）
function goToMenu() {
  uni.pageScrollTo({
    scrollTop: 600,
    duration: 300
  })
}

// 跳转消息页面
function goToMessages() {
  uni.showToast({
    title: '消息功能开发中',
    icon: 'none'
  })
}

// 跳转商品详情
function goProductDetail(product: Product) {
  uni.navigateTo({
    url: `/pages/product/detail?id=${product.id}`
  })
}

// 加入购物车
function addToCart(_product: Product) {
  uni.showToast({
    title: '已加入购物车',
    icon: 'success'
  })
  // TODO: 调用购物车 store
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #fdf8f3;
  padding-bottom: 120rpx;
}

// 英雄区域
.hero-section {
  position: relative;
  height: 50vh;
  min-height: 500rpx;
  overflow: visible;

  .hero-bg {
    width: 100%;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
    z-index: 1;
  }

  .hero-overlay {
    position: relative;
    z-index: 2;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0 32rpx;
    padding-top: env(safe-area-inset-top);

    .brand-info {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .brand-title {
      font-size: 56rpx;
      font-weight: 700;
      color: #5d4037;
      margin-bottom: 16rpx;
      text-shadow: 0 2rpx 8rpx rgba(255, 255, 255, 0.8);
    }

    .brand-slogan {
      font-size: 24rpx;
      color: #8b5a3c;
      text-shadow: 0 1rpx 4rpx rgba(255, 255, 255, 0.8);
    }
  }

  .msg-btn {
    position: absolute;
    top: calc(env(safe-area-inset-top) + 24rpx);
    right: 32rpx;
    z-index: 3;
    width: 80rpx;
    height: 80rpx;
    background-color: rgba(255, 255, 255, 0.9);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);

    &:active {
      opacity: 0.8;
    }

    .msg-icon {
      font-size: 40rpx;
    }

    .msg-badge {
      position: absolute;
      top: 8rpx;
      right: 8rpx;
      min-width: 32rpx;
      height: 32rpx;
      padding: 0 8rpx;
      font-size: 20rpx;
      color: #fff;
      background-color: #ff4d4f;
      border-radius: 16rpx;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
}

// 快捷入口卡片 - 交界处过渡
.quick-actions {
  position: relative;
  z-index: 10;
  margin-top: -80rpx;
  padding: 0 32rpx;
  display: flex;
  gap: 24rpx;

  .action-card {
    flex: 1;
    background-color: #fff;
    border-radius: 24rpx;
    padding: 32rpx 24rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.1);
    transition: all 0.3s;

    &:active {
      opacity: 0.8;
      transform: translateY(2rpx);
    }

    .action-icon {
      font-size: 56rpx;
      margin-bottom: 12rpx;
    }

    .action-text {
      font-size: 28rpx;
      font-weight: 500;
      color: #5d4037;
      margin-bottom: 4rpx;
    }

    .action-subtitle {
      font-size: 20rpx;
      color: #c4a46b;
      letter-spacing: 2rpx;
    }
  }
}

// 日期选择区域
.date-section {
  background: linear-gradient(135deg, #f5ede4 0%, #e8d5b7 100%);
  padding: 32rpx;
  margin: 32rpx 32rpx 24rpx;
  border-radius: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);

  .date-label {
    font-size: 28rpx;
    font-weight: 500;
    color: #5d4037;
    display: block;
    margin-bottom: 20rpx;
  }

  .date-selector {
    display: flex;
    gap: 16rpx;
  }

  .date-option {
    flex: 1;
    background-color: #fff;
    border: 2rpx solid #e8d5b7;
    border-radius: 32rpx;
    padding: 24rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    transition: all 0.3s;

    &:active {
      opacity: 0.8;
    }

    &.active {
      background-color: #fff;
      border-color: #c4a46b;
      border-width: 3rpx;
      box-shadow: 0 4rpx 16rpx rgba(196, 164, 107, 0.2);
      transform: scale(1.02);
    }

    .date-option-text {
      font-size: 26rpx;
      color: #5d4037;
      font-weight: 500;
      margin-bottom: 8rpx;
    }

    .date-option-date {
      font-size: 22rpx;
      color: #c4a46b;
    }
  }
}

// 分类区域
.category-section {
  background-color: #f5ede4;
  margin: 0 32rpx 24rpx;
  border-radius: 24rpx;
  padding: 8rpx 0;

  .category-scroll {
    white-space: nowrap;
  }

  .category-list {
    display: inline-flex;
    padding: 0 16rpx;
  }

  .category-item {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 20rpx 32rpx;
    position: relative;

    .category-name {
      font-size: 28rpx;
      color: #999;
      transition: all 0.3s;
    }

    &.active {
      .category-name {
        color: #c4a46b;
        font-weight: 600;
        font-size: 32rpx;
      }

      &::after {
        content: '';
        position: absolute;
        bottom: 12rpx;
        left: 50%;
        transform: translateX(-50%);
        width: 40rpx;
        height: 6rpx;
        background-color: #c4a46b;
        border-radius: 3rpx;
      }
    }
  }
}

// 商品区域
.product-section {
  padding: 0 32rpx;
}

.product-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;

  .product-item {
    width: calc(50% - 10rpx);
    box-sizing: border-box;
  }
}

.empty-wrapper {
  padding: 80rpx 0;
}
</style>
