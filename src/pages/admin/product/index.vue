<template>
  <view class="page">
    <!-- 顶部搜索区 -->
    <view class="header">
      <view class="search-bar">
        <text class="search-icon">🔍</text>
        <input
          class="search-input"
          v-model="searchKeyword"
          placeholder="搜索商品名称"
          confirm-type="search"
          @confirm="doSearch"
        />
        <text class="clear-btn" v-if="searchKeyword" @tap="clearSearch">✕</text>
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
              <view class="product-desc" v-if="product.description">{{ product.description }}</view>
              <view class="product-price">
                <text class="price-current">¥{{ (product.price / 100).toFixed(2) }}</text>
                <text class="price-original" v-if="product.originalPrice">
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
      <view v-else class="empty-state">
        <text class="empty-icon">🛍️</text>
        <text class="empty-text">暂无商品</text>
        <view class="empty-btn" @tap="addProduct">
          <text>添加商品</text>
        </view>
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
    result = result.filter(p =>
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
function editProduct(product: any) {
  uni.showToast({ title: `编辑: ${product.name}`, icon: 'none' })
}

// 上下架切换
function toggleStatus(product: any) {
  const action = product.status === 'on' ? '下架' : '上架'
  uni.showModal({
    title: `${action}商品`,
    content: `确定${action}「${product.name}」？`,
    success: (res) => {
      if (res.confirm) {
        product.status = product.status === 'on' ? 'off' : 'on'
        uni.showToast({ title: `已${action}`, icon: 'success' })
      }
    }
  })
}

// 删除商品
function deleteProduct(product: any) {
  uni.showModal({
    title: '删除商品',
    content: `确定删除「${product.name}」？删除后无法恢复`,
    confirmColor: '#ff4d4f',
    success: (res) => {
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
function goStockSetting(product: any) {
  uni.navigateTo({ url: `/pages/admin/stock/index?productId=${product.id}` })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

// 顶部搜索区
.header {
  background-color: #fff;
  padding: 88rpx 32rpx 24rpx;
}

.search-bar {
  display: flex;
  align-items: center;
  background-color: #f5f5f5;
  border-radius: 40rpx;
  padding: 16rpx 24rpx;

  .search-icon {
    font-size: 32rpx;
    margin-right: 12rpx;
  }

  .search-input {
    flex: 1;
    font-size: 28rpx;
    background: transparent;
  }

  .clear-btn {
    font-size: 28rpx;
    color: #999;
    padding: 8rpx;
  }
}

// 分类Tab
.category-tabs {
  background-color: #fff;
  border-bottom: 1rpx solid #f0f0f0;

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
    padding: 24rpx 20rpx;
    font-size: 28rpx;
    color: #666;
    position: relative;

    &.active {
      color: #8b4513;
      font-weight: 500;

      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 48rpx;
        height: 6rpx;
        background-color: #8b4513;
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
  background-color: #fff;
  padding: 16rpx 32rpx;
  gap: 24rpx;

  .status-item {
    padding: 12rpx 32rpx;
    font-size: 26rpx;
    color: #666;
    background-color: #f5f5f5;
    border-radius: 32rpx;

    &.active {
      color: #fff;
      background-color: #8b4513;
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
  background-color: #fff;
  border-radius: 20rpx;
  overflow: hidden;

  &.offline {
    opacity: 0.6;

    .product-image {
      filter: grayscale(50%);
    }
  }
}

.card-content {
  display: flex;
  padding: 24rpx;

  .product-image {
    width: 180rpx;
    height: 180rpx;
    border-radius: 16rpx;
    flex-shrink: 0;
    background-color: #f5f5f5;
  }

  .product-info {
    flex: 1;
    min-width: 0;
    margin-left: 24rpx;
    display: flex;
    flex-direction: column;

    .product-name {
      font-size: 30rpx;
      font-weight: 500;
      color: #333;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .product-desc {
      font-size: 24rpx;
      color: #999;
      margin-top: 8rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .product-price {
      display: flex;
      align-items: baseline;
      margin-top: 16rpx;
      gap: 12rpx;

      .price-current {
        font-size: 36rpx;
        font-weight: 600;
        color: #8b5a2b;
      }

      .price-original {
        font-size: 24rpx;
        color: #999;
        text-decoration: line-through;
      }
    }

    .product-stats {
      display: flex;
      align-items: center;
      margin-top: auto;
      padding-top: 12rpx;

      .stat-item {
        font-size: 24rpx;
        color: #999;
      }

      .stat-divider {
        margin: 0 12rpx;
        color: #e0e0e0;
      }

      .stat-link {
        font-size: 24rpx;
        color: #8b4513;
      }
    }
  }
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 24rpx;
  border-top: 1rpx solid #f5f5f5;

  .status-badge {
    font-size: 24rpx;
    padding: 8rpx 20rpx;
    border-radius: 8rpx;

    &.on {
      color: #52c41a;
      background-color: #f6ffed;
    }

    &.off {
      color: #999;
      background-color: #f5f5f5;
    }
  }

  .card-actions {
    display: flex;
    gap: 16rpx;
  }
}

.action-btn {
  padding: 12rpx 24rpx;
  font-size: 26rpx;
  color: #666;
  background-color: #f5f5f5;
  border-radius: 32rpx;

  &.primary {
    color: #fff;
    background-color: #52c41a;
  }

  &.warn {
    color: #fff;
    background-color: #faad14;
  }

  &.danger {
    color: #ff4d4f;
    background-color: #fff1f0;
  }
}

// 空状态
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 32rpx;

  .empty-icon {
    font-size: 100rpx;
    margin-bottom: 24rpx;
  }

  .empty-text {
    font-size: 28rpx;
    color: #999;
    margin-bottom: 32rpx;
  }

  .empty-btn {
    padding: 20rpx 48rpx;
    font-size: 28rpx;
    color: #fff;
    background-color: #8b4513;
    border-radius: 40rpx;
  }
}

// 悬浮添加按钮
.fab-btn {
  position: fixed;
  right: 32rpx;
  bottom: calc(180rpx + env(safe-area-inset-bottom));
  width: 100rpx;
  height: 100rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #8b4513;
  border-radius: 50%;
  box-shadow: 0 8rpx 24rpx rgba(139, 69, 19, 0.4);
  z-index: 100;

  &:active {
    transform: scale(0.95);
  }

  .fab-icon {
    font-size: 56rpx;
    color: #fff;
    font-weight: 300;
  }
}

// 底部占位
.bottom-placeholder {
  height: calc(120rpx + env(safe-area-inset-bottom));
}
</style>
