<template>
  <view class="ss-price" :class="[`ss-price--${size}`]">
    <text class="ss-price__symbol">¥</text>
    <text class="ss-price__integer">{{ integer }}</text>
    <text class="ss-price__decimal" v-if="showDecimal">.{{ decimal }}</text>
    <text class="ss-price__original" v-if="originalPrice">
      ¥{{ formatOriginal }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  /** 价格（单位：分） */
  value: number
  /** 尺寸 */
  size?: 'large' | 'medium' | 'small'
  /** 是否显示小数 */
  showDecimal?: boolean
  /** 原价（单位：分），显示划线价 */
  originalPrice?: number
}

const props = withDefaults(defineProps<Props>(), {
  size: 'medium',
  showDecimal: true
})

// 整数部分
const integer = computed(() => Math.floor(props.value / 100))

// 小数部分（补零）
const decimal = computed(() => String(props.value % 100).padStart(2, '0'))

// 格式化原价
const formatOriginal = computed(() => {
  if (!props.originalPrice) return ''
  const int = Math.floor(props.originalPrice / 100)
  const dec = String(props.originalPrice % 100).padStart(2, '0')
  return `${int}.${dec}`
})
</script>

<style lang="scss" scoped>
.ss-price {
  display: inline-flex;
  align-items: baseline;
  color: $ss-primary-color;
  font-weight: 500;

  &__symbol {
    font-size: 0.75em;
    margin-right: 2rpx;
  }

  &__integer {
    font-size: 1em;
    font-weight: 600;
  }

  &__decimal {
    font-size: 0.75em;
  }

  &__original {
    margin-left: 8rpx;
    font-size: 0.75em;
    color: $ss-text-placeholder;
    text-decoration: line-through;
    font-weight: normal;
  }

  // 尺寸变体
  &--large {
    font-size: 40rpx;

    .ss-price__integer {
      font-size: 56rpx;
    }
  }

  &--medium {
    font-size: 28rpx;

    .ss-price__integer {
      font-size: 36rpx;
    }
  }

  &--small {
    font-size: 22rpx;

    .ss-price__integer {
      font-size: 28rpx;
    }
  }
}
</style>
