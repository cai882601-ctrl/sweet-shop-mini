<template>
  <view class="page">
    <!-- 顶部区域 -->
    <view class="header">
      <view class="header__content">
        <view class="shop-info">
          <text class="location-icon">📍</text>
          <text class="shop-name">石狮·私房甜品</text>
        </view>
        <view class="header__right">
          <view class="msg-btn">
            <text class="msg-icon">🔔</text>
            <view class="msg-badge" v-if="unreadCount > 0">
              {{ unreadCount > 99 ? '99+' : unreadCount }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 预约提示条 -->
    <view class="booking-bar">
      <view class="booking-info">
        <text class="calendar-icon">📅</text>
        <text class="booking-text">今日下单，{{ pickupDateText }}取货</text>
      </view>
      <view class="date-picker" @tap="showDatePicker">
        <text class="date-text">{{ selectedDateDisplay }}</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <!-- 分类导航 -->
    <view class="category-nav">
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
      <view class="product-grid" v-if="products.length > 0">
        <view class="product-item" v-for="item in filteredProducts" :key="item.id">
          <ProductCard
            :product="item"
            @click="goProductDetail"
            @add-cart="addToCart"
          />
        </view>
      </view>

      <!-- 空状态 -->
      <view class="empty-wrapper" v-else>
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
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import ProductCard from '@/components/business/ProductCard/index.vue'
import SsEmpty from '@/components/common/Empty/index.vue'

// 未读消息数
const unreadCount = ref(2)

// 取货日期
const pickupDate = ref('tomorrow')
const pickupDateText = computed(() => pickupDate.value === 'tomorrow' ? '明日' : '后日')
const selectedDateDisplay = computed(() => {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + (pickupDate.value === 'tomorrow' ? 1 : 2))
  return `${tomorrow.getMonth() + 1}月${tomorrow.getDate()}日`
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
    image: 'https://picsum.photos/400/400?random=1',
    price: 800,
    originalPrice: undefined,
    stock: 12,
    tag: '热销',
    categoryId: 'tart'
  },
  {
    id: '2',
    name: '法式拿破仑 千层酥皮配香草卡仕达',
    image: 'https://picsum.photos/400/400?random=2',
    price: 3800,
    originalPrice: 4500,
    stock: 5,
    tag: '招牌',
    categoryId: 'napoleon'
  },
  {
    id: '3',
    name: '原味可颂 法式黄油香',
    image: 'https://picsum.photos/400/400?random=3',
    price: 1500,
    originalPrice: undefined,
    stock: 8,
    tag: undefined,
    categoryId: 'croissant'
  },
  {
    id: '4',
    name: '巧克力熔岩蛋挞',
    image: 'https://picsum.photos/400/400?random=4',
    price: 1000,
    originalPrice: undefined,
    stock: 3,
    tag: '新品',
    categoryId: 'tart'
  },
  {
    id: '5',
    name: '草莓拿破仑 当季新鲜草莓',
    image: 'https://picsum.photos/400/400?random=5',
    price: 4200,
    originalPrice: undefined,
    stock: 0,
    tag: undefined,
    categoryId: 'napoleon'
  },
  {
    id: '6',
    name: '杏仁可颂 酥脆杏仁片',
    image: 'https://picsum.photos/400/400?random=6',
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

// 选择分类
function selectCategory(id: string) {
  currentCategory.value = id
}

// 显示日期选择器
function showDatePicker() {
  uni.showActionSheet({
    itemList: ['明天取货', '后天取货'],
    success: (res) => {
      pickupDate.value = res.tapIndex === 0 ? 'tomorrow' : 'dayAfter'
    }
  })
}

// 跳转商品详情
function goProductDetail(product: any) {
  uni.navigateTo({
    url: `/pages/product/detail?id=${product.id}`
  })
}

// 加入购物车
function addToCart(product: any) {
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
  background-color: $ss-bg-color;
  padding-bottom: 120rpx;
}

// 顶部区域
.header {
  background: linear-gradient(135deg, #f5e6d3 0%, #fff8f0 100%);
  padding-top: env(safe-area-inset-top);

  &__content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24rpx 32rpx;
  }

  .shop-info {
    display: flex;
    align-items: center;

    .location-icon {
      font-size: 32rpx;
      margin-right: 8rpx;
    }

    .shop-name {
      font-size: $ss-font-lg;
      font-weight: 600;
      color: $ss-primary-color;
    }
  }

  &__right {
    .msg-btn {
      position: relative;
      padding: 8rpx;

      .msg-icon {
        font-size: 40rpx;
      }

      .msg-badge {
        position: absolute;
        top: 0;
        right: 0;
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
}

// 预约提示条
.booking-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 32rpx;
  background-color: #fff8f0;
  border-bottom: 1rpx solid $ss-border-light;

  .booking-info {
    display: flex;
    align-items: center;

    .calendar-icon {
      font-size: 32rpx;
      margin-right: 12rpx;
    }

    .booking-text {
      font-size: $ss-font-base;
      color: $ss-text-color;
    }
  }

  .date-picker {
    display: flex;
    align-items: center;
    padding: 8rpx 16rpx;
    background-color: $ss-bg-white;
    border-radius: $ss-radius-sm;

    .date-text {
      font-size: $ss-font-sm;
      color: $ss-primary-color;
    }

    .arrow {
      margin-left: 8rpx;
      font-size: 24rpx;
      color: $ss-text-placeholder;
    }
  }
}

// 分类导航
.category-nav {
  background-color: $ss-bg-white;
  border-bottom: 1rpx solid $ss-border-light;

  .category-scroll {
    white-space: nowrap;
  }

  .category-list {
    display: inline-flex;
    padding: 0 24rpx;
  }

  .category-item {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 24rpx 32rpx;
    position: relative;

    .category-name {
      font-size: $ss-font-base;
      color: $ss-text-secondary;
    }

    &.active {
      .category-name {
        color: $ss-primary-color;
        font-weight: 500;
      }

      &::after {
        content: '';
        position: absolute;
        bottom: 8rpx;
        left: 50%;
        transform: translateX(-50%);
        width: 40rpx;
        height: 6rpx;
        background-color: $ss-primary-color;
        border-radius: 3rpx;
      }
    }
  }
}

// 商品区域
.product-section {
  padding: 24rpx 32rpx;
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
