<template>
  <view class="ss-empty">
    <view class="ss-empty__icon">
      <text class="ss-empty__emoji">{{ emojiMap[type] }}</text>
    </view>
    <text class="ss-empty__text">{{ displayText }}</text>
    <text class="ss-empty__hint" v-if="hint">{{ hint }}</text>
    <view class="ss-empty__action" v-if="showAction">
      <button class="ss-empty__btn" @tap="handleAction">
        {{ actionText }}
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  /** 空状态类型 */
  type?: 'default' | 'cart' | 'order' | 'search' | 'network' | 'favorite'
  /** 提示文字 */
  text?: string
  /** 辅助提示 */
  hint?: string
  /** 是否显示操作按钮 */
  showAction?: boolean
  /** 操作按钮文字 */
  actionText?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'default',
  showAction: false,
  actionText: '去看看'
})

const emit = defineEmits<{
  (e: 'action'): void
}>()

// emoji 图标映射
const emojiMap: Record<string, string> = {
  default: '📭',
  cart: '🛒',
  order: '📋',
  search: '🔍',
  network: '📡',
  favorite: '⭐'
}

// 默认提示文字映射
const textMap: Record<string, string> = {
  default: '暂无数据',
  cart: '购物车是空的',
  order: '暂无订单',
  search: '未找到相关内容',
  network: '网络连接失败',
  favorite: '暂无收藏'
}

// 显示的文字
const displayText = computed(() => props.text || textMap[props.type])

function handleAction() {
  emit('action')
}
</script>

<style lang="scss" scoped>
.ss-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 40rpx;

  &__icon {
    margin-bottom: 24rpx;
  }

  &__emoji {
    font-size: 120rpx;
    line-height: 1;
  }

  &__text {
    font-size: $ss-font-md;
    color: $ss-text-color;
    margin-bottom: 8rpx;
  }

  &__hint {
    font-size: $ss-font-sm;
    color: $ss-text-placeholder;
    margin-bottom: 24rpx;
  }

  &__action {
    margin-top: 24rpx;
  }

  &__btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0 40rpx;
    height: 72rpx;
    font-size: $ss-font-base;
    color: $ss-text-white;
    background-color: $ss-primary-color;
    border-radius: $ss-radius-base;
    border: none;

    &::after {
      border: none;
    }
  }
}
</style>
