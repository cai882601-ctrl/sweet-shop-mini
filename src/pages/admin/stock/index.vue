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
        <text class="overview__value">{{ stockOverview.setCount }}/{{ stockOverview.totalCount }}</text>
        <text class="overview__label">已设置</text>
      </view>
      <view class="overview__divider"></view>
      <view class="overview__item">
        <text class="overview__value">{{ stockOverview.reservedCount }}<text class="unit">份</text></text>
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
        :class="{ 'not-set': !item.isSet, 'readonly': isPastDate }"
      >
        <view class="stock-card__main">
          <image class="product-image" :src="item.productImage" mode="aspectFill" />
          <view class="product-info">
            <view class="product-name-row">
              <text class="product-name">{{ item.productName }}</text>
              <text v-if="!item.isSet" class="unset-tag">未设置</text>
              <text
                v-else
                class="status-tag"
                :class="item.status"
              >{{ getStatusText(item.status) }}</text>
            </view>

            <template v-if="item.isSet">
              <view class="stock-info">
                <view class="info-row">
                  <text class="info-item">限量: <text class="info-value">{{ item.total }}</text></text>
                  <text class="info-item">已订: <text class="info-value sold">{{ item.sold }}</text></text>
                </view>
                <view class="info-row">
                  <text class="info-item">剩余: <text class="info-value" :class="item.status">{{ item.remaining }}</text></text>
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
                type="number"
                class="edit-qty-input"
                v-model="editQuantity"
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
                  <input type="number" v-model="product.quantity" :disabled="!product.selected" />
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
  return d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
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
    productImage: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=200&h=200&fit=crop',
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
    productImage: 'https://images.unsplash.com/photo-1621955964441-c173e01c135b?w=200&h=200&fit=crop',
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
    productImage: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=200&h=200&fit=crop',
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
    productImage: 'https://images.unsplash.com/photo-1530610476181-d83430b64dcd?w=200&h=200&fit=crop',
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

const batchProducts = ref(stockList.value.map(item => ({
  productId: item.productId,
  productName: item.productName,
  selected: item.isSet,
  quantity: item.total || 20
})))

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
  background-color: #f5f5f5;
  padding-bottom: 40rpx;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 88rpx 32rpx 32rpx;
  background-color: #fff;

  &__left {
    width: 80rpx;

    .back-icon {
      font-size: 48rpx;
      color: #333;
    }
  }

  &__title {
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
  }

  &__right {
    width: 120rpx;
    text-align: right;

    .batch-btn {
      font-size: 28rpx;
      color: #8b5a2b;
    }
  }
}

// 日期选择器
.date-selector {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32rpx;
  background-color: #fff;
  margin-top: 2rpx;

  .arrow {
    width: 64rpx;
    height: 64rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f5f5f5;
    border-radius: 50%;

    text {
      font-size: 36rpx;
      color: #333;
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
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
    }

    .date-tag {
      font-size: 24rpx;
      color: #fff;
      background-color: #8b5a2b;
      padding: 4rpx 16rpx;
      border-radius: 20rpx;

      &.tomorrow {
        background-color: #e67e22;
      }
    }
  }
}

// 库存概览
.overview {
  display: flex;
  align-items: center;
  background-color: #fff;
  margin: 24rpx 32rpx;
  padding: 32rpx;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);

  &__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8rpx;
  }

  &__value {
    font-size: 40rpx;
    font-weight: 600;
    color: #333;

    .unit {
      font-size: 24rpx;
      font-weight: 400;
      color: #666;
      margin-left: 4rpx;
    }

    &.warning {
      color: #e67e22;
    }
  }

  &__label {
    font-size: 24rpx;
    color: #999;
  }

  &__divider {
    width: 2rpx;
    height: 60rpx;
    background-color: #eee;
  }
}

// 只读提示
.readonly-notice {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 16rpx 32rpx;
  background-color: #fff3e0;
  margin: 0 32rpx 24rpx;
  border-radius: 8rpx;

  .notice-icon {
    font-size: 28rpx;
    color: #e67e22;
  }

  .notice-text {
    font-size: 24rpx;
    color: #e67e22;
  }
}

// 库存列表
.stock-list {
  padding: 0 32rpx;
}

.stock-card {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);

  &.not-set {
    border: 2rpx dashed #ddd;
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
    border-radius: 12rpx;
    flex-shrink: 0;
  }

  .product-info {
    flex: 1;
    min-width: 0;
  }

  .product-name-row {
    display: flex;
    align-items: center;
    gap: 12rpx;
    margin-bottom: 12rpx;
  }

  .product-name {
    font-size: 30rpx;
    font-weight: 500;
    color: #333;
  }

  .unset-tag {
    font-size: 22rpx;
    color: #999;
    background-color: #f5f5f5;
    padding: 4rpx 12rpx;
    border-radius: 4rpx;
  }

  .status-tag {
    font-size: 22rpx;
    padding: 4rpx 12rpx;
    border-radius: 4rpx;

    &.sufficient {
      color: #27ae60;
      background-color: #e8f8f0;
    }

    &.low {
      color: #e67e22;
      background-color: #fef5e7;
    }

    &.soldout {
      color: #e74c3c;
      background-color: #fdedec;
    }
  }

  .stock-info {
    .info-row {
      display: flex;
      gap: 32rpx;
      margin-bottom: 8rpx;
    }

    .info-item {
      font-size: 26rpx;
      color: #666;
    }

    .info-value {
      font-weight: 500;
      color: #333;

      &.sold {
        color: #8b5a2b;
      }

      &.sufficient {
        color: #27ae60;
      }

      &.low {
        color: #e67e22;
      }

      &.soldout {
        color: #e74c3c;
      }
    }
  }

  .unset-hint {
    font-size: 26rpx;
    color: #999;
    margin-top: 16rpx;
  }

  &__actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 24rpx;
    margin-top: 24rpx;
    padding-top: 24rpx;
    border-top: 2rpx solid #f5f5f5;
  }

  .quantity-control {
    display: flex;
    align-items: center;
    gap: 16rpx;
  }

  .qty-btn {
    width: 56rpx;
    height: 56rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f5f5f5;
    border-radius: 8rpx;

    text {
      font-size: 32rpx;
      color: #333;
    }

    &.disabled {
      opacity: 0.4;
    }

    &.plus {
      background-color: #8b5a2b;

      text {
        color: #fff;
      }
    }
  }

  .qty-value {
    font-size: 32rpx;
    font-weight: 600;
    color: #333;
    min-width: 60rpx;
    text-align: center;
  }

  .edit-btn {
    padding: 12rpx 32rpx;
    background-color: #f5f5f5;
    border-radius: 8rpx;

    text {
      font-size: 26rpx;
      color: #666;
    }
  }

  .set-btn {
    flex: 1;
    padding: 20rpx;
    background-color: #8b5a2b;
    border-radius: 8rpx;
    text-align: center;

    text {
      font-size: 28rpx;
      color: #fff;
    }
  }

  .readonly-text {
    font-size: 26rpx;
    color: #999;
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
  width: 600rpx;
  background-color: #fff;
  border-radius: 24rpx;
  overflow: hidden;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 32rpx;
    border-bottom: 2rpx solid #f5f5f5;
  }

  &__title {
    font-size: 32rpx;
    font-weight: 600;
    color: #333;
  }

  &__close {
    width: 48rpx;
    height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    text {
      font-size: 40rpx;
      color: #999;
    }
  }

  &__body {
    padding: 32rpx;
  }

  &__footer {
    display: flex;
    border-top: 2rpx solid #f5f5f5;
  }
}

.modal-btn {
  flex: 1;
  padding: 28rpx;
  text-align: center;

  text {
    font-size: 30rpx;
  }

  &.cancel {
    border-right: 2rpx solid #f5f5f5;

    text {
      color: #666;
    }
  }

  &.confirm {
    text {
      color: #8b5a2b;
      font-weight: 500;
    }
  }
}

// 编辑弹窗内容
.edit-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.edit-label {
  font-size: 28rpx;
  color: #666;
}

.edit-value {
  font-size: 28rpx;
  color: #333;
}

.edit-divider {
  height: 2rpx;
  background-color: #f5f5f5;
  margin: 24rpx 0;
}

.edit-stock {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
}

.edit-stock-label {
  font-size: 28rpx;
  color: #333;
}

.edit-quantity {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.edit-qty-btn {
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
  border-radius: 12rpx;

  text {
    font-size: 40rpx;
    color: #333;
  }

  &.disabled {
    opacity: 0.4;
  }
}

.edit-qty-input {
  width: 160rpx;
  height: 72rpx;
  text-align: center;
  font-size: 36rpx;
  font-weight: 600;
  border: 2rpx solid #ddd;
  border-radius: 12rpx;
}

.edit-hint {
  margin-top: 24rpx;
  text-align: center;

  text {
    font-size: 24rpx;
    color: #e67e22;
  }
}

// 批量设置弹窗
.batch-modal {
  width: 650rpx;
  max-height: 80vh;

  .modal__body {
    max-height: 60vh;
    overflow-y: auto;
  }
}

.batch-section {
  margin-bottom: 24rpx;
}

.batch-section-title {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
  margin-bottom: 20rpx;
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
  padding: 16rpx 24rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;

  &.selected {
    background-color: #fef5e7;
  }

  .date-label {
    font-size: 26rpx;
    color: #333;
  }
}

.batch-divider {
  height: 2rpx;
  background-color: #f5f5f5;
  margin: 24rpx 0;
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

  .product-label {
    flex: 1;
    font-size: 28rpx;
    color: #333;
  }

  .batch-qty-input {
    display: flex;
    align-items: center;
    gap: 8rpx;

    input {
      width: 100rpx;
      height: 56rpx;
      text-align: center;
      font-size: 28rpx;
      border: 2rpx solid #ddd;
      border-radius: 8rpx;

      &:disabled {
        background-color: #f5f5f5;
        color: #999;
      }
    }

    .qty-unit {
      font-size: 24rpx;
      color: #666;
    }
  }
}

.checkbox {
  width: 40rpx;
  height: 40rpx;
  border: 2rpx solid #ddd;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  text {
    font-size: 24rpx;
    color: #fff;
  }

  &.checked {
    background-color: #8b5a2b;
    border-color: #8b5a2b;
  }
}
</style>
