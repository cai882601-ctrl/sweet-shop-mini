<template>
  <view class="page">
    <!-- 顶部搜索区 -->
    <view class="header">
      <view class="search-bar">
        <text class="search-icon">🔍</text>
        <input
          v-model="searchKeyword"
          class="search-input"
          placeholder="搜索商品名称"
          confirm-type="search"
          @confirm="doSearch"
        />
        <text v-if="searchKeyword" class="clear-btn" @tap="clearSearch">✕</text>
      </view>
    </view>

    <!-- 分类Tab -->
    <view class="category-tabs">
      <scroll-view scroll-x class="tabs-scroll">
        <view class="tabs-wrapper">
          <view
            v-for="cat in categories"
            :key="cat.id"
            class="tab-item"
            :class="{ active: currentCategory === cat.id }"
            @tap="switchCategory(cat.id)"
          >
            <text class="tab-label">{{ cat.name }}</text>
            <text class="tab-count">({{ cat.count }})</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 状态筛选 -->
    <view class="status-filter">
      <view
        v-for="item in statusOptions"
        :key="item.value"
        class="status-item"
        :class="{ active: currentStatus === item.value }"
        @tap="switchStatus(item.value)"
      >
        <text>{{ item.label }}</text>
      </view>
    </view>

    <!-- 商品列表 -->
    <scroll-view
      scroll-y
      class="product-list"
      refresher-enabled
      :refresher-triggered="isRefreshing"
      @refresherrefresh="onRefresh"
    >
      <view v-if="filteredProducts.length > 0">
        <view
          v-for="product in filteredProducts"
          :key="product.id"
          class="product-card"
          :class="{ offline: product.status === 'off' }"
        >
          <!-- 商品主体 -->
          <view class="card-content">
            <image class="product-image" :src="product.image" mode="aspectFill" />
            <view class="product-info">
              <view class="product-name">{{ product.name }}</view>
              <view v-if="product.description" class="product-desc">{{ product.description }}</view>
              <view class="product-price">
                <text class="price-current">¥{{ (product.price / 100).toFixed(2) }}</text>
                <text v-if="product.originalPrice" class="price-original">
                  ¥{{ (product.originalPrice / 100).toFixed(2) }}
                </text>
              </view>
              <view class="product-stats">
                <text class="stat-item">销量 {{ product.sales }}</text>
                <text class="stat-divider">|</text>
                <text class="stat-link" @tap.stop="goStockSetting(product)">库存设置</text>
              </view>
            </view>
          </view>

          <!-- 商品底部 -->
          <view class="card-footer">
            <view class="status-badge" :class="product.status">
              {{ product.status === 'on' ? '上架中' : '已下架' }}
            </view>
            <view class="card-actions">
              <view class="action-btn" @tap.stop="editProduct(product)">
                <text>编辑</text>
              </view>
              <view
                class="action-btn"
                :class="product.status === 'on' ? 'warn' : 'primary'"
                @tap.stop="toggleStatus(product)"
              >
                <text>{{ product.status === 'on' ? '下架' : '上架' }}</text>
              </view>
              <view class="action-btn danger" @tap.stop="deleteProduct(product)">
                <text>删除</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-else class="empty-wrapper">
        <SsEmpty
          type="default"
          text="暂无商品"
          hint="赶快添加商品开始售卖吧"
          :show-action="true"
          action-text="添加商品"
          @action="addProduct"
        />
      </view>
    </scroll-view>

    <!-- 悬浮添加按钮 -->
    <view class="fab-btn" @tap="addProduct">
      <text class="fab-icon">+</text>
    </view>

    <!-- 底部占位 -->
    <view class="bottom-placeholder"></view>

    <!-- 自定义TabBar -->
    <AdminTabBar current="/pages/admin/product/index" />
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import AdminTabBar from '@/components/AdminTabBar.vue'
import SsEmpty from '@/components/common/Empty/index.vue'

// 类型定义
interface AdminProduct {
  id: string
  name: string
  description: string
  categoryId: string
  image: string
  price: number
  originalPrice: number | null
  sales: number
  status: 'on' | 'off'
}

// 搜索关键词
const searchKeyword = ref('')

// 分类数据
const categories = reactive([
  { id: 'all', name: '全部', count: 12 },
  { id: 'tart', name: '蛋挞', count: 3 },
  { id: 'napoleon', name: '拿破仑', count: 4 },
  { id: 'croissant', name: '可颂', count: 3 },
  { id: 'cake', name: '蛋糕', count: 2 }
])
const currentCategory = ref('all')

// 状态筛选
const currentStatus = ref('all')
const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'on', label: '上架中' },
  { value: 'off', label: '已下架' }
]

// 刷新状态
const isRefreshing = ref(false)

// Mock商品数据
const products = reactive([
  {
    id: '1',
    name: '原味拿破仑',
    description: '千层酥皮配香草卡仕达',
    categoryId: 'napoleon',
    image: '/static/products/napoleon.jpg',
    price: 3800,
    originalPrice: 4500,
    sales: 128,
    status: 'on'
  },
  {
    id: '2',
    name: '葡式蛋挞(6个装)',
    description: '经典原味，酥脆外皮',
    categoryId: 'tart',
    image: '/static/products/tart.jpg',
    price: 4800,
    originalPrice: null,
    sales: 256,
    status: 'on'
  },
  {
    id: '3',
    name: '原味可颂',
    description: '法式黄油香',
    categoryId: 'croissant',
    image: '/static/products/croissant.jpg',
    price: 1500,
    originalPrice: null,
    sales: 89,
    status: 'on'
  },
  {
    id: '4',
    name: '巧克力熔岩蛋挞',
    description: '浓郁巧克力爆浆',
    categoryId: 'tart',
    image: '/static/products/choco-tart.jpg',
    price: 1200,
    originalPrice: null,
    sales: 67,
    status: 'on'
  },
  {
    id: '5',
    name: '杏仁可颂',
    description: '酥脆杏仁片',
    categoryId: 'croissant',
    image: '/static/products/almond-croissant.jpg',
    price: 1800,
    originalPrice: null,
    sales: 45,
    status: 'on'
  },
  {
    id: '6',
    name: '草莓千层蛋糕',
    description: '新鲜草莓夹心',
    categoryId: 'cake',
    image: '/static/products/strawberry-cake.jpg',
    price: 6800,
    originalPrice: 7800,
    sales: 34,
    status: 'on'
  },
  {
    id: '7',
    name: '提拉米苏',
    description: '意式经典',
    categoryId: 'cake',
    image: '/static/products/tiramisu.jpg',
    price: 5800,
    originalPrice: null,
    sales: 28,
    status: 'off'
  },
  {
    id: '8',
    name: '芒果慕斯',
    description: '季节限定',
    categoryId: 'cake',
    image: '/static/products/mango-mousse.jpg',
    price: 5500,
    originalPrice: null,
    sales: 15,
    status: 'off'
  },
  {
    id: '9',
    name: '法式拿破仑',
    description: '经典法式甜点',
    categoryId: 'napoleon',
    image: '/static/products/french-napoleon.jpg',
    price: 4200,
    originalPrice: null,
    sales: 92,
    status: 'on'
  },
  {
    id: '10',
    name: '抹茶蛋挞',
    description: '宇治抹茶风味',
    categoryId: 'tart',
    image: '/static/products/matcha-tart.jpg',
    price: 1000,
    originalPrice: null,
    sales: 56,
    status: 'off'
  }
])

// 过滤后的商品
const filteredProducts = computed(() => {
  let result = [...products]

  // 分类筛选
  if (currentCategory.value !== 'all') {
    result = result.filter(p => p.categoryId === currentCategory.value)
  }

  // 状态筛选
  if (currentStatus.value !== 'all') {
    result = result.filter(p => p.status === currentStatus.value)
  }

  // 搜索筛选
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(
      p =>
        p.name.toLowerCase().includes(keyword) ||
        (p.description && p.description.toLowerCase().includes(keyword))
    )
  }

  return result
})

// 搜索
function doSearch() {
  uni.showToast({ title: `搜索: ${searchKeyword.value}`, icon: 'none' })
}

// 清除搜索
function clearSearch() {
  searchKeyword.value = ''
}

// 切换分类
function switchCategory(categoryId: string) {
  currentCategory.value = categoryId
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

// 添加商品
function addProduct() {
  uni.showToast({ title: '跳转添加商品页', icon: 'none' })
}

// 编辑商品
function editProduct(product: AdminProduct) {
  uni.showToast({ title: `编辑: ${product.name}`, icon: 'none' })
}

// 上下架切换
function toggleStatus(product: AdminProduct) {
  const action = product.status === 'on' ? '下架' : '上架'
  uni.showModal({
    title: `${action}商品`,
    content: `确定${action}「${product.name}」？`,
    success: res => {
      if (res.confirm) {
        product.status = product.status === 'on' ? 'off' : 'on'
        uni.showToast({ title: `已${action}`, icon: 'success' })
      }
    }
  })
}

// 删除商品
function deleteProduct(product: AdminProduct) {
  uni.showModal({
    title: '删除商品',
    content: `确定删除「${product.name}」？删除后无法恢复`,
    confirmColor: '#ff4d4f',
    success: res => {
      if (res.confirm) {
        const index = products.findIndex(p => p.id === product.id)
        if (index > -1) {
          products.splice(index, 1)
        }
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    }
  })
}

// 库存设置
function goStockSetting(product: AdminProduct) {
  uni.navigateTo({ url: `/pages/admin/stock/index?productId=${product.id}` })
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

// 分类Tab
.category-tabs {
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
    padding: 28rpx 20rpx;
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
      font-size: 24rpx;
    }
  }
}

// 状态筛选
.status-filter {
  display: flex;
  background: linear-gradient(180deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  padding: 20rpx 32rpx;
  gap: 20rpx;

  .status-item {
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

// 商品列表
.product-list {
  height: calc(100vh - 380rpx - 120rpx - env(safe-area-inset-bottom));
}

// 商品卡片
.product-card {
  margin: 24rpx 32rpx;
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  overflow: hidden;
  box-shadow: $ss-shadow-sm;
  border: 1rpx solid rgba(196, 164, 107, 0.1);
  transition: all 0.2s ease;

  &.offline {
    opacity: 0.7;

    .product-image {
      filter: grayscale(40%);
    }

    .card-content {
      background: linear-gradient(
        135deg,
        rgba(250, 248, 245, 0.8) 0%,
        rgba(245, 242, 238, 0.8) 100%
      );
    }
  }
}

.card-content {
  display: flex;
  padding: 28rpx;

  .product-image {
    width: 180rpx;
    height: 180rpx;
    border-radius: $ss-radius-md;
    flex-shrink: 0;
    background: $ss-bg-cream;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
  }

  .product-info {
    flex: 1;
    min-width: 0;
    margin-left: 24rpx;
    display: flex;
    flex-direction: column;

    .product-name {
      font-size: 32rpx;
      font-weight: 600;
      color: $ss-text-color;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .product-desc {
      font-size: 26rpx;
      color: $ss-text-secondary;
      margin-top: 10rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .product-price {
      display: flex;
      align-items: baseline;
      margin-top: 20rpx;
      gap: 12rpx;

      .price-current {
        font-size: 40rpx;
        font-weight: 700;
        color: $ss-primary-color;
      }

      .price-original {
        font-size: 26rpx;
        color: $ss-text-placeholder;
        text-decoration: line-through;
      }
    }

    .product-stats {
      display: flex;
      align-items: center;
      margin-top: auto;
      padding-top: 16rpx;

      .stat-item {
        font-size: 24rpx;
        color: $ss-text-secondary;
      }

      .stat-divider {
        margin: 0 16rpx;
        color: rgba(196, 164, 107, 0.3);
      }

      .stat-link {
        font-size: 26rpx;
        color: $ss-primary-color;
        font-weight: 500;
      }
    }
  }
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 28rpx;
  background: rgba(196, 164, 107, 0.05);
  border-top: 1rpx dashed rgba(196, 164, 107, 0.2);

  .status-badge {
    font-size: 24rpx;
    padding: 10rpx 24rpx;
    border-radius: 20rpx;
    font-weight: 500;

    &.on {
      color: #6b8e5b;
      background: linear-gradient(
        135deg,
        rgba(107, 142, 91, 0.15) 0%,
        rgba(107, 142, 91, 0.1) 100%
      );
    }

    &.off {
      color: $ss-text-placeholder;
      background: rgba(153, 153, 153, 0.1);
    }
  }

  .card-actions {
    display: flex;
    gap: 16rpx;
  }
}

.action-btn {
  padding: 14rpx 28rpx;
  font-size: 26rpx;
  color: $ss-text-secondary;
  background: $ss-bg-white;
  border-radius: 32rpx;
  border: 1rpx solid rgba(196, 164, 107, 0.3);
  font-weight: 500;
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.98);
  }

  &.primary {
    color: $ss-text-white;
    background: linear-gradient(135deg, #6b8e5b 0%, #5a7a4a 100%);
    border: none;
    box-shadow: 0 4rpx 12rpx rgba(107, 142, 91, 0.3);
  }

  &.warn {
    color: $ss-text-white;
    background: $ss-gradient-primary;
    border: none;
    box-shadow: 0 4rpx 12rpx rgba(196, 164, 107, 0.3);
  }

  &.danger {
    color: #c17a6e;
    background: rgba(193, 122, 110, 0.1);
    border: 1rpx solid rgba(193, 122, 110, 0.3);
  }
}

// 空状态
.empty-wrapper {
  padding: 80rpx 32rpx;
}

// 悬浮添加按钮
.fab-btn {
  position: fixed;
  right: 32rpx;
  bottom: calc(180rpx + env(safe-area-inset-bottom));
  width: 112rpx;
  height: 112rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $ss-gradient-primary;
  border-radius: 50%;
  box-shadow: 0 8rpx 32rpx rgba(196, 164, 107, 0.5);
  z-index: 100;
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.95);
    box-shadow: 0 4rpx 16rpx rgba(196, 164, 107, 0.4);
  }

  .fab-icon {
    font-size: 60rpx;
    color: $ss-text-white;
    font-weight: 300;
  }
}

// 底部占位
.bottom-placeholder {
  height: calc(120rpx + env(safe-area-inset-bottom));
}
</style>
