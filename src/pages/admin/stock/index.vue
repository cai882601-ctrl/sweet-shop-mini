<template>
  <view class="page">
    <view class="header">
      <view class="header__left" @tap="goBack">
        <text class="back-icon">‹</text>
      </view>
      <text class="header__title">库存管理</text>
      <view class="header__right" @tap="openBatchSettings">
        <text class="batch-btn">批量设置</text>
      </view>
    </view>

    <!-- 日期选择器 -->
    <view class="date-selector">
      <view class="arrow" :class="{ disabled: isPastLimit }" @tap="prevDay">
        <text>‹</text>
      </view>
      <view class="date-display" @tap="showDatePicker">
        <text class="date-text">{{ formatDateDisplay(selectedDate) }}</text>
        <text v-if="isToday" class="date-tag">今天</text>
        <text v-else-if="isTomorrow" class="date-tag tomorrow">明天</text>
      </view>
      <view class="arrow" :class="{ disabled: isFutureLimit }" @tap="nextDay">
        <text>›</text>
      </view>
    </view>

    <!-- 库存概览 -->
    <view class="overview">
      <view class="overview__item">
        <text class="overview__value">
          {{ stockOverview.setCount }}/{{ stockOverview.totalCount }}
        </text>
        <text class="overview__label">已设置</text>
      </view>
      <view class="overview__divider"></view>
      <view class="overview__item">
        <text class="overview__value">
          {{ stockOverview.reservedCount }}
          <text class="unit">份</text>
        </text>
        <text class="overview__label">已预订</text>
      </view>
      <view class="overview__divider"></view>
      <view class="overview__item">
        <text class="overview__value warning">{{ stockOverview.unsetCount }}</text>
        <text class="overview__label">未设置</text>
      </view>
    </view>

    <!-- 历史日期提示 -->
    <view v-if="isPastDate" class="readonly-notice">
      <text class="notice-icon">ℹ</text>
      <text class="notice-text">历史日期仅供查看，不可编辑</text>
    </view>

    <!-- 商品库存列表 -->
    <view class="stock-list">
      <view
        v-for="item in stockList"
        :key="item.productId"
        class="stock-card"
        :class="{ 'not-set': !item.isSet, readonly: isPastDate }"
      >
        <view class="stock-card__main">
          <image class="product-image" :src="item.productImage" mode="aspectFill" />
          <view class="product-info">
            <view class="product-name-row">
              <text class="product-name">{{ item.productName }}</text>
              <text v-if="!item.isSet" class="unset-tag">未设置</text>
              <text v-else class="status-tag" :class="item.status">
                {{ getStatusText(item.status) }}
              </text>
            </view>

            <template v-if="item.isSet">
              <view class="stock-info">
                <view class="info-row">
                  <text class="info-item">
                    限量:
                    <text class="info-value">{{ item.total }}</text>
                  </text>
                  <text class="info-item">
                    已订:
                    <text class="info-value sold">{{ item.sold }}</text>
                  </text>
                </view>
                <view class="info-row">
                  <text class="info-item">
                    剩余:
                    <text class="info-value" :class="item.status">{{ item.remaining }}</text>
                  </text>
                </view>
              </view>
            </template>
            <template v-else>
              <text class="unset-hint">点击设置今日库存</text>
            </template>
          </view>
        </view>

        <view class="stock-card__actions">
          <template v-if="item.isSet && !isPastDate">
            <view class="quantity-control">
              <view
                class="qty-btn minus"
                :class="{ disabled: item.total <= item.sold }"
                @tap="decreaseStock(item)"
              >
                <text>-</text>
              </view>
              <text class="qty-value">{{ item.total }}</text>
              <view class="qty-btn plus" @tap="increaseStock(item)">
                <text>+</text>
              </view>
            </view>
            <view class="edit-btn" @tap="editStock(item)">
              <text>编辑</text>
            </view>
          </template>
          <template v-else-if="!item.isSet && !isPastDate">
            <view class="set-btn" @tap="setStock(item)">
              <text>设置库存</text>
            </view>
          </template>
          <template v-else>
            <text class="readonly-text">只读</text>
          </template>
        </view>
      </view>
    </view>

    <!-- 编辑库存弹窗 -->
    <view v-if="showEditModal" class="modal-overlay" @tap="closeEditModal">
      <view class="modal" @tap.stop>
        <view class="modal__header">
          <text class="modal__title">{{ editingItem?.isSet ? '编辑库存' : '设置库存' }}</text>
          <view class="modal__close" @tap="closeEditModal">
            <text>×</text>
          </view>
        </view>
        <view class="modal__body">
          <view class="edit-info">
            <text class="edit-label">商品</text>
            <text class="edit-value">{{ editingItem?.productName }}</text>
          </view>
          <view class="edit-info">
            <text class="edit-label">日期</text>
            <text class="edit-value">{{ formatDateFull(selectedDate) }}</text>
          </view>
          <view class="edit-divider"></view>
          <view class="edit-stock">
            <text class="edit-stock-label">今日限量</text>
            <view class="edit-quantity">
              <view
                class="edit-qty-btn"
                :class="{ disabled: editQuantity <= minEditQuantity }"
                @tap="editQuantity > minEditQuantity && editQuantity--"
              >
                <text>-</text>
              </view>
              <input
                v-model="editQuantity"
                type="number"
                class="edit-qty-input"
                @blur="validateEditQuantity"
              />
              <view
                class="edit-qty-btn"
                :class="{ disabled: editQuantity >= 999 }"
                @tap="editQuantity < 999 && editQuantity++"
              >
                <text>+</text>
              </view>
            </view>
          </view>
          <view v-if="editingItem?.isSet && editingItem.sold > 0" class="edit-hint">
            <text>已预订: {{ editingItem.sold }}份（不可减少到此值以下）</text>
          </view>
        </view>
        <view class="modal__footer">
          <view class="modal-btn cancel" @tap="closeEditModal">
            <text>取消</text>
          </view>
          <view class="modal-btn confirm" @tap="saveStock">
            <text>保存</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 批量设置弹窗 -->
    <view v-if="showBatchModal" class="modal-overlay" @tap="closeBatchModal">
      <view class="modal batch-modal" @tap.stop>
        <view class="modal__header">
          <text class="modal__title">批量设置库存</text>
          <view class="modal__close" @tap="closeBatchModal">
            <text>×</text>
          </view>
        </view>
        <view class="modal__body">
          <view class="batch-section">
            <text class="batch-section-title">应用日期</text>
            <view class="batch-dates">
              <view
                v-for="(date, index) in batchDates"
                :key="index"
                class="batch-date-item"
                :class="{ selected: date.selected }"
                @tap="date.selected = !date.selected"
              >
                <view class="checkbox" :class="{ checked: date.selected }">
                  <text v-if="date.selected">✓</text>
                </view>
                <text class="date-label">{{ date.label }}</text>
              </view>
            </view>
          </view>
          <view class="batch-divider"></view>
          <view class="batch-section">
            <text class="batch-section-title">设置库存</text>
            <view class="batch-products">
              <view
                v-for="product in batchProducts"
                :key="product.productId"
                class="batch-product-item"
              >
                <view
                  class="checkbox"
                  :class="{ checked: product.selected }"
                  @tap="product.selected = !product.selected"
                >
                  <text v-if="product.selected">✓</text>
                </view>
                <text class="product-label">{{ product.productName }}</text>
                <view class="batch-qty-input">
                  <input v-model="product.quantity" type="number" :disabled="!product.selected" />
                  <text class="qty-unit">份</text>
                </view>
              </view>
            </view>
          </view>
        </view>
        <view class="modal__footer">
          <view class="modal-btn cancel" @tap="closeBatchModal">
            <text>取消</text>
          </view>
          <view class="modal-btn confirm" @tap="saveBatchStock">
            <text>确定</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

// 日期相关
const selectedDate = ref(new Date())

const isToday = computed(() => {
  const today = new Date()
  return isSameDay(selectedDate.value, today)
})

const isTomorrow = computed(() => {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return isSameDay(selectedDate.value, tomorrow)
})

const isPastDate = computed(() => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const selected = new Date(selectedDate.value)
  selected.setHours(0, 0, 0, 0)
  return selected < today
})

const isPastLimit = computed(() => {
  const limit = new Date()
  limit.setDate(limit.getDate() - 7)
  return selectedDate.value <= limit
})

const isFutureLimit = computed(() => {
  const limit = new Date()
  limit.setDate(limit.getDate() + 7)
  return selectedDate.value >= limit
})

function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  )
}

function formatDateDisplay(date: Date): string {
  const month = date.getMonth() + 1
  const day = date.getDate()
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const weekday = weekdays[date.getDay()]
  return `${month}月${day}日(${weekday})`
}

function formatDateFull(date: Date): string {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${year}年${month}月${day}日`
}

function prevDay() {
  if (isPastLimit.value) return
  const newDate = new Date(selectedDate.value)
  newDate.setDate(newDate.getDate() - 1)
  selectedDate.value = newDate
}

function nextDay() {
  if (isFutureLimit.value) return
  const newDate = new Date(selectedDate.value)
  newDate.setDate(newDate.getDate() + 1)
  selectedDate.value = newDate
}

function showDatePicker() {
  // TODO: 实现日期选择器
}

// Mock数据
interface StockItem {
  productId: string
  productName: string
  productImage: string
  isSet: boolean
  total: number
  sold: number
  locked: number
  remaining: number
  status: 'sufficient' | 'low' | 'soldout'
}

const stockList = ref<StockItem[]>([
  {
    productId: '1',
    productName: '原味拿破仑',
    productImage:
      'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=200&h=200&fit=crop',
    isSet: true,
    total: 20,
    sold: 15,
    locked: 2,
    remaining: 5,
    status: 'low'
  },
  {
    productId: '2',
    productName: '葡式蛋挞(6个装)',
    productImage:
      'https://images.unsplash.com/photo-1621955964441-c173e01c135b?w=200&h=200&fit=crop',
    isSet: true,
    total: 30,
    sold: 28,
    locked: 1,
    remaining: 2,
    status: 'low'
  },
  {
    productId: '3',
    productName: '草莓千层',
    productImage:
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=200&h=200&fit=crop',
    isSet: true,
    total: 15,
    sold: 0,
    locked: 0,
    remaining: 15,
    status: 'sufficient'
  },
  {
    productId: '4',
    productName: '原味可颂',
    productImage: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=200&h=200&fit=crop',
    isSet: true,
    total: 25,
    sold: 25,
    locked: 0,
    remaining: 0,
    status: 'soldout'
  },
  {
    productId: '5',
    productName: '巧克力可颂',
    productImage:
      'https://images.unsplash.com/photo-1530610476181-d83430b64dcd?w=200&h=200&fit=crop',
    isSet: false,
    total: 0,
    sold: 0,
    locked: 0,
    remaining: 0,
    status: 'sufficient'
  },
  {
    productId: '6',
    productName: '抹茶蛋糕',
    productImage: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=200&h=200&fit=crop',
    isSet: false,
    total: 0,
    sold: 0,
    locked: 0,
    remaining: 0,
    status: 'sufficient'
  }
])

// 库存概览
const stockOverview = computed(() => {
  const totalCount = stockList.value.length
  const setCount = stockList.value.filter(item => item.isSet).length
  const unsetCount = totalCount - setCount
  const reservedCount = stockList.value.reduce((sum, item) => sum + item.sold, 0)
  return { totalCount, setCount, unsetCount, reservedCount }
})

function getStatusText(status: string): string {
  const statusMap: Record<string, string> = {
    sufficient: '充足',
    low: '即将售罄',
    soldout: '已售罄'
  }
  return statusMap[status] || ''
}

// 库存调整
function decreaseStock(item: StockItem) {
  if (item.total <= item.sold) return
  item.total--
  item.remaining = item.total - item.sold
  updateStockStatus(item)
  // TODO: 防抖保存
}

function increaseStock(item: StockItem) {
  if (item.total >= 999) return
  item.total++
  item.remaining = item.total - item.sold
  updateStockStatus(item)
  // TODO: 防抖保存
}

function updateStockStatus(item: StockItem) {
  if (item.remaining === 0) {
    item.status = 'soldout'
  } else if (item.remaining <= 10) {
    item.status = 'low'
  } else {
    item.status = 'sufficient'
  }
}

// 编辑弹窗
const showEditModal = ref(false)
const editingItem = ref<StockItem | null>(null)
const editQuantity = ref(20)

const minEditQuantity = computed(() => {
  return editingItem.value?.sold || 1
})

function editStock(item: StockItem) {
  editingItem.value = item
  editQuantity.value = item.total
  showEditModal.value = true
}

function setStock(item: StockItem) {
  editingItem.value = item
  editQuantity.value = 20
  showEditModal.value = true
}

function closeEditModal() {
  showEditModal.value = false
  editingItem.value = null
}

function validateEditQuantity() {
  if (editQuantity.value < minEditQuantity.value) {
    editQuantity.value = minEditQuantity.value
  }
  if (editQuantity.value > 999) {
    editQuantity.value = 999
  }
}

function saveStock() {
  if (!editingItem.value) return

  const item = stockList.value.find(i => i.productId === editingItem.value!.productId)
  if (item) {
    item.isSet = true
    item.total = editQuantity.value
    item.remaining = item.total - item.sold
    updateStockStatus(item)
  }

  uni.showToast({
    title: '保存成功',
    icon: 'success'
  })
  closeEditModal()
}

// 批量设置
const showBatchModal = ref(false)

const batchDates = ref([
  { label: '明天', selected: true },
  { label: '后天', selected: false },
  { label: '大后天', selected: false }
])

const batchProducts = ref(
  stockList.value.map(item => ({
    productId: item.productId,
    productName: item.productName,
    selected: item.isSet,
    quantity: item.total || 20
  }))
)

function openBatchSettings() {
  batchProducts.value = stockList.value.map(item => ({
    productId: item.productId,
    productName: item.productName,
    selected: item.isSet,
    quantity: item.total || 20
  }))
  showBatchModal.value = true
}

function closeBatchModal() {
  showBatchModal.value = false
}

function saveBatchStock() {
  const selectedDates = batchDates.value.filter(d => d.selected)
  const selectedProducts = batchProducts.value.filter(p => p.selected)

  if (selectedDates.length === 0) {
    uni.showToast({ title: '请选择日期', icon: 'none' })
    return
  }

  if (selectedProducts.length === 0) {
    uni.showToast({ title: '请选择商品', icon: 'none' })
    return
  }

  uni.showToast({
    title: `已设置${selectedProducts.length}个商品`,
    icon: 'success'
  })
  closeBatchModal()
}

function goBack() {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: $ss-bg-color;
  padding-bottom: 40rpx;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: env(safe-area-inset-top) 32rpx 32rpx;
  padding-top: calc(env(safe-area-inset-top) + 20rpx);
  background: linear-gradient(180deg, $ss-bg-white 0%, $ss-bg-cream 100%);

  &__left {
    width: 80rpx;

    .back-icon {
      font-size: 44rpx;
      color: $ss-primary-color;
      font-weight: 500;
    }
  }

  &__title {
    font-size: 36rpx;
    font-weight: 600;
    color: $ss-text-color;
  }

  &__right {
    width: 120rpx;
    text-align: right;

    .batch-btn {
      font-size: 28rpx;
      color: $ss-primary-color;
      font-weight: 500;
    }
  }
}

// 日期选择器
.date-selector {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32rpx;
  background: linear-gradient(180deg, $ss-bg-cream 0%, $ss-bg-white 100%);

  .arrow {
    width: 68rpx;
    height: 68rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $ss-bg-white;
    border-radius: 50%;
    box-shadow: 0 2rpx 12rpx rgba(196, 164, 107, 0.15);
    border: 1rpx solid rgba(196, 164, 107, 0.2);
    transition: all 0.2s ease;

    &:active {
      transform: scale(0.95);
    }

    text {
      font-size: 40rpx;
      color: $ss-primary-color;
      font-weight: 500;
    }

    &.disabled {
      opacity: 0.4;
    }
  }

  .date-display {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16rpx;

    .date-text {
      font-size: 34rpx;
      font-weight: 600;
      color: $ss-text-color;
    }

    .date-tag {
      font-size: 24rpx;
      color: $ss-text-white;
      background: $ss-gradient-primary;
      padding: 6rpx 20rpx;
      border-radius: 24rpx;
      box-shadow: 0 2rpx 8rpx rgba(196, 164, 107, 0.3);

      &.tomorrow {
        background: linear-gradient(135deg, #d4a574 0%, #c4a46b 100%);
      }
    }
  }
}

// 库存概览
.overview {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  margin: 24rpx 32rpx;
  padding: 32rpx;
  border-radius: $ss-radius-lg;
  box-shadow: $ss-shadow-sm;
  border: 1rpx solid rgba(196, 164, 107, 0.1);

  &__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12rpx;
  }

  &__value {
    font-size: 44rpx;
    font-weight: 700;
    color: $ss-text-color;

    .unit {
      font-size: 24rpx;
      font-weight: 400;
      color: $ss-text-secondary;
      margin-left: 4rpx;
    }

    &.warning {
      color: $ss-primary-color;
    }
  }

  &__label {
    font-size: 24rpx;
    color: $ss-text-secondary;
  }

  &__divider {
    width: 2rpx;
    height: 60rpx;
    background: linear-gradient(
      180deg,
      transparent 0%,
      rgba(196, 164, 107, 0.3) 50%,
      transparent 100%
    );
  }
}

// 只读提示
.readonly-notice {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  padding: 20rpx 32rpx;
  background: linear-gradient(135deg, rgba(196, 164, 107, 0.15) 0%, rgba(196, 164, 107, 0.08) 100%);
  margin: 0 32rpx 24rpx;
  border-radius: $ss-radius-md;
  border: 1rpx solid rgba(196, 164, 107, 0.2);

  .notice-icon {
    font-size: 28rpx;
    color: $ss-primary-color;
  }

  .notice-text {
    font-size: 26rpx;
    color: $ss-primary-color;
    font-weight: 500;
  }
}

// 库存列表
.stock-list {
  padding: 0 32rpx;
}

.stock-card {
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: $ss-shadow-sm;
  border: 1rpx solid rgba(196, 164, 107, 0.1);
  transition: all 0.2s ease;

  &.not-set {
    border: 2rpx dashed rgba(196, 164, 107, 0.4);
    background: linear-gradient(135deg, $ss-bg-cream 0%, rgba(196, 164, 107, 0.05) 100%);
  }

  &.readonly {
    opacity: 0.7;
  }

  &__main {
    display: flex;
    gap: 24rpx;
  }

  .product-image {
    width: 120rpx;
    height: 120rpx;
    border-radius: $ss-radius-md;
    flex-shrink: 0;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
  }

  .product-info {
    flex: 1;
    min-width: 0;
  }

  .product-name-row {
    display: flex;
    align-items: center;
    gap: 12rpx;
    margin-bottom: 16rpx;
  }

  .product-name {
    font-size: 30rpx;
    font-weight: 600;
    color: $ss-text-color;
  }

  .unset-tag {
    font-size: 22rpx;
    color: $ss-text-placeholder;
    background: rgba(153, 153, 153, 0.1);
    padding: 6rpx 16rpx;
    border-radius: 16rpx;
  }

  .status-tag {
    font-size: 22rpx;
    padding: 6rpx 16rpx;
    border-radius: 16rpx;
    font-weight: 500;

    &.sufficient {
      color: #6b8e5b;
      background: linear-gradient(
        135deg,
        rgba(107, 142, 91, 0.15) 0%,
        rgba(107, 142, 91, 0.1) 100%
      );
    }

    &.low {
      color: $ss-primary-color;
      background: linear-gradient(
        135deg,
        rgba(196, 164, 107, 0.15) 0%,
        rgba(196, 164, 107, 0.1) 100%
      );
    }

    &.soldout {
      color: #c17a6e;
      background: linear-gradient(
        135deg,
        rgba(193, 122, 110, 0.15) 0%,
        rgba(193, 122, 110, 0.1) 100%
      );
    }
  }

  .stock-info {
    .info-row {
      display: flex;
      gap: 32rpx;
      margin-bottom: 10rpx;
    }

    .info-item {
      font-size: 26rpx;
      color: $ss-text-secondary;
    }

    .info-value {
      font-weight: 600;
      color: $ss-text-color;

      &.sold {
        color: $ss-primary-color;
      }

      &.sufficient {
        color: #6b8e5b;
      }

      &.low {
        color: $ss-primary-color;
      }

      &.soldout {
        color: #c17a6e;
      }
    }
  }

  .unset-hint {
    font-size: 26rpx;
    color: $ss-text-placeholder;
    margin-top: 16rpx;
  }

  &__actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 20rpx;
    margin-top: 24rpx;
    padding-top: 24rpx;
    border-top: 1rpx dashed rgba(196, 164, 107, 0.2);
  }

  .quantity-control {
    display: flex;
    align-items: center;
    gap: 16rpx;
  }

  .qty-btn {
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $ss-bg-cream;
    border-radius: $ss-radius-sm;
    border: 1rpx solid rgba(196, 164, 107, 0.2);
    transition: all 0.2s ease;

    &:active {
      transform: scale(0.95);
    }

    text {
      font-size: 36rpx;
      color: $ss-text-secondary;
    }

    &.disabled {
      opacity: 0.4;
    }

    &.plus {
      background: $ss-gradient-primary;
      border: none;
      box-shadow: 0 4rpx 12rpx rgba(196, 164, 107, 0.3);

      text {
        color: $ss-text-white;
      }
    }
  }

  .qty-value {
    font-size: 36rpx;
    font-weight: 700;
    color: $ss-primary-color;
    min-width: 72rpx;
    text-align: center;
  }

  .edit-btn {
    padding: 14rpx 32rpx;
    background: $ss-bg-cream;
    border-radius: 32rpx;
    border: 1rpx solid rgba(196, 164, 107, 0.3);
    transition: all 0.2s ease;

    &:active {
      transform: scale(0.98);
    }

    text {
      font-size: 26rpx;
      color: $ss-text-secondary;
      font-weight: 500;
    }
  }

  .set-btn {
    flex: 1;
    padding: 20rpx;
    background: $ss-gradient-primary;
    border-radius: 40rpx;
    text-align: center;
    box-shadow: 0 4rpx 16rpx rgba(196, 164, 107, 0.4);
    transition: all 0.2s ease;

    &:active {
      transform: scale(0.98);
    }

    text {
      font-size: 28rpx;
      color: $ss-text-white;
      font-weight: 500;
    }
  }

  .readonly-text {
    font-size: 26rpx;
    color: $ss-text-placeholder;
  }
}

// 弹窗
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  width: 620rpx;
  background: linear-gradient(180deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  overflow: hidden;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.15);

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 32rpx;
    border-bottom: 1rpx solid rgba(196, 164, 107, 0.15);
    background: $ss-bg-white;
  }

  &__title {
    font-size: 34rpx;
    font-weight: 600;
    color: $ss-text-color;
  }

  &__close {
    width: 52rpx;
    height: 52rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(196, 164, 107, 0.1);
    border-radius: 50%;

    text {
      font-size: 36rpx;
      color: $ss-text-secondary;
    }
  }

  &__body {
    padding: 32rpx;
  }

  &__footer {
    display: flex;
    gap: 24rpx;
    padding: 24rpx 32rpx;
    background: $ss-bg-white;
    border-top: 1rpx solid rgba(196, 164, 107, 0.1);
  }
}

.modal-btn {
  flex: 1;
  padding: 24rpx;
  text-align: center;
  border-radius: 40rpx;
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.98);
  }

  text {
    font-size: 30rpx;
    font-weight: 500;
  }

  &.cancel {
    background: $ss-bg-cream;
    border: 1rpx solid rgba(196, 164, 107, 0.3);

    text {
      color: $ss-text-secondary;
    }
  }

  &.confirm {
    background: $ss-gradient-primary;
    box-shadow: 0 4rpx 16rpx rgba(196, 164, 107, 0.4);

    text {
      color: $ss-text-white;
    }
  }
}

// 编辑弹窗内容
.edit-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20rpx;
  padding: 16rpx 20rpx;
  background: rgba(196, 164, 107, 0.08);
  border-radius: $ss-radius-md;
}

.edit-label {
  font-size: 28rpx;
  color: $ss-text-secondary;
}

.edit-value {
  font-size: 28rpx;
  color: $ss-text-color;
  font-weight: 500;
}

.edit-divider {
  height: 1rpx;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(196, 164, 107, 0.3) 50%,
    transparent 100%
  );
  margin: 28rpx 0;
}

.edit-stock {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28rpx;
}

.edit-stock-label {
  font-size: 30rpx;
  color: $ss-text-color;
  font-weight: 500;
}

.edit-quantity {
  display: flex;
  align-items: center;
  gap: 28rpx;
}

.edit-qty-btn {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $ss-bg-cream;
  border-radius: $ss-radius-md;
  border: 1rpx solid rgba(196, 164, 107, 0.2);
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.95);
  }

  text {
    font-size: 44rpx;
    color: $ss-primary-color;
  }

  &.disabled {
    opacity: 0.4;
  }
}

.edit-qty-input {
  width: 180rpx;
  height: 80rpx;
  text-align: center;
  font-size: 40rpx;
  font-weight: 700;
  color: $ss-primary-color;
  border: 2rpx solid rgba(196, 164, 107, 0.3);
  border-radius: $ss-radius-md;
  background: $ss-bg-white;
}

.edit-hint {
  margin-top: 24rpx;
  text-align: center;
  padding: 16rpx 24rpx;
  background: linear-gradient(135deg, rgba(196, 164, 107, 0.1) 0%, rgba(196, 164, 107, 0.05) 100%);
  border-radius: $ss-radius-md;

  text {
    font-size: 24rpx;
    color: $ss-primary-color;
  }
}

// 批量设置弹窗
.batch-modal {
  width: 670rpx;
  max-height: 80vh;

  .modal__body {
    max-height: 60vh;
    overflow-y: auto;
  }
}

.batch-section {
  margin-bottom: 28rpx;
}

.batch-section-title {
  font-size: 28rpx;
  color: $ss-text-color;
  font-weight: 600;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;

  &::before {
    content: '';
    width: 6rpx;
    height: 24rpx;
    background: $ss-gradient-primary;
    border-radius: 3rpx;
    margin-right: 12rpx;
  }
}

.batch-dates {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.batch-date-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 18rpx 28rpx;
  background: $ss-bg-cream;
  border-radius: $ss-radius-md;
  border: 1rpx solid rgba(196, 164, 107, 0.2);
  transition: all 0.2s ease;

  &.selected {
    background: linear-gradient(
      135deg,
      rgba(196, 164, 107, 0.15) 0%,
      rgba(196, 164, 107, 0.1) 100%
    );
    border-color: $ss-primary-color;
  }

  .date-label {
    font-size: 28rpx;
    color: $ss-text-color;
  }
}

.batch-divider {
  height: 1rpx;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(196, 164, 107, 0.3) 50%,
    transparent 100%
  );
  margin: 28rpx 0;
}

.batch-products {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.batch-product-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx;
  background: rgba(196, 164, 107, 0.05);
  border-radius: $ss-radius-md;

  .product-label {
    flex: 1;
    font-size: 28rpx;
    color: $ss-text-color;
  }

  .batch-qty-input {
    display: flex;
    align-items: center;
    gap: 8rpx;

    input {
      width: 100rpx;
      height: 60rpx;
      text-align: center;
      font-size: 28rpx;
      font-weight: 500;
      border: 1rpx solid rgba(196, 164, 107, 0.3);
      border-radius: $ss-radius-sm;
      background: $ss-bg-white;
      color: $ss-primary-color;

      &:disabled {
        background: $ss-bg-cream;
        color: $ss-text-placeholder;
      }
    }

    .qty-unit {
      font-size: 24rpx;
      color: $ss-text-secondary;
    }
  }
}

.checkbox {
  width: 44rpx;
  height: 44rpx;
  border: 2rpx solid rgba(196, 164, 107, 0.4);
  border-radius: $ss-radius-sm;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s ease;

  text {
    font-size: 26rpx;
    color: $ss-text-white;
  }

  &.checked {
    background: $ss-gradient-primary;
    border-color: $ss-primary-color;
    box-shadow: 0 2rpx 8rpx rgba(196, 164, 107, 0.3);
  }
}
</style>
