<template>
  <view class="ss-product-card" @tap="handleClick">
    <!-- 商品图片 -->
    <view class="ss-product-card__image">
      <image
        :src="product.image"
        mode="aspectFill"
        lazy-load
        class="image"
      />
      <!-- 售罄遮罩 -->
      <view class="soldout-mask" v-if="isSoldOut">
        <text>已售罄</text>
      </view>
      <!-- 标签 -->
      <view class="tag" v-if="product.tag && !isSoldOut">
        {{ product.tag }}
      </view>
    </view>

    <!-- 商品信息 -->
    <view class="ss-product-card__info">
      <!-- 商品名称 -->
      <text class="name">{{ product.name }}</text>

      <!-- 价格行 -->
      <view class="price-row">
        <SsPrice
          :value="product.price"
          size="medium"
          :original-price="product.originalPrice"
        />
      </view>

      <!-- 库存和加购 -->
      <view class="action-row">
        <text class="stock" :class="stockClass">{{ stockText }}</text>
        <view
          class="add-btn"
          :class="{ disabled: isSoldOut }"
          @tap.stop="handleAddCart"
        >
          <text class="add-icon">+</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import SsPrice from '@/components/common/Price/index.vue'

interface Product {
  id: string
  name: string
  image: string
  price: number
  originalPrice?: number
  stock: number
  tag?: string
}

interface Props {
  product: Product
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'click', product: Product): void
  (e: 'add-cart', product: Product): void
}>()

// 是否售罄
const isSoldOut = computed(() => props.product.stock === 0)

// 是否库存紧张
const isLowStock = computed(() => props.product.stock > 0 && props.product.stock <= 5)

// 库存文字
const stockText = computed(() => {
  if (isSoldOut.value) return '已售罄'
  if (isLowStock.value) return `仅剩${props.product.stock}份`
  return `剩${props.product.stock}份`
})

// 库存样式
const stockClass = computed(() => ({
  'stock--low': isLowStock.value,
  'stock--empty': isSoldOut.value
}))

function handleClick() {
  emit('click', props.product)
}

function handleAddCart() {
  if (!isSoldOut.value) {
    emit('add-cart', props.product)
  }
}
</script>

<style lang="scss" scoped>
.ss-product-card {
  background-color: $ss-bg-white;
  border-radius: $ss-radius-md;
  overflow: hidden;

  &__image {
    position: relative;
    width: 100%;
    padding-bottom: 100%; // 1:1 比例

    .image {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
    }

    .soldout-mask {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;

      text {
        color: $ss-text-white;
        font-size: $ss-font-lg;
        font-weight: 500;
      }
    }

    .tag {
      position: absolute;
      top: 12rpx;
      left: 12rpx;
      padding: 4rpx 12rpx;
      font-size: $ss-font-xs;
      color: $ss-text-white;
      background-color: $ss-primary-color;
      border-radius: $ss-radius-sm;
    }
  }

  &__info {
    padding: 16rpx;

    .name {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
      font-size: $ss-font-base;
      color: $ss-text-color;
      line-height: 1.4;
      height: 78rpx; // 两行高度
    }

    .price-row {
      margin-top: 12rpx;
    }

    .action-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 12rpx;

      .stock {
        font-size: $ss-font-sm;
        color: $ss-text-placeholder;

        &--low {
          color: $ss-stock-low;
        }

        &--empty {
          color: $ss-stock-empty;
        }
      }

      .add-btn {
        width: 48rpx;
        height: 48rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: $ss-primary-color;
        border-radius: 50%;
        transition: transform 0.1s, opacity 0.2s;

        &:active {
          transform: scale(0.9);
        }

        &.disabled {
          background-color: $ss-border-color;
          pointer-events: none;
        }

        .add-icon {
          color: $ss-text-white;
          font-size: 36rpx;
          font-weight: 300;
          line-height: 1;
        }
      }
    }
  }
}
</style>
