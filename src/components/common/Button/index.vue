<template>
  <button
    class="ss-button"
    :class="[
      `ss-button--${type}`,
      `ss-button--${size}`,
      {
        'ss-button--disabled': disabled,
        'ss-button--loading': loading,
        'ss-button--block': block
      }
    ]"
    :disabled="disabled || loading"
    @tap="handleClick"
  >
    <view class="ss-button__loading" v-if="loading">
      <view class="ss-button__loading-icon"></view>
    </view>
    <view class="ss-button__content">
      <slot></slot>
    </view>
  </button>
</template>

<script setup lang="ts">
interface Props {
  /** 按钮类型 */
  type?: 'primary' | 'secondary' | 'text' | 'warn'
  /** 按钮尺寸 */
  size?: 'large' | 'medium' | 'small' | 'mini'
  /** 是否禁用 */
  disabled?: boolean
  /** 是否加载中 */
  loading?: boolean
  /** 是否块级按钮 */
  block?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'primary',
  size: 'medium',
  disabled: false,
  loading: false,
  block: false
})

const emit = defineEmits<{
  (e: 'click'): void
}>()

function handleClick() {
  if (!props.disabled && !props.loading) {
    emit('click')
  }
}
</script>

<style lang="scss" scoped>
.ss-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: $ss-radius-base;
  font-weight: 500;
  transition: opacity 0.2s;

  &::after {
    border: none;
  }

  // 类型变体
  &--primary {
    background-color: $ss-primary-color;
    color: $ss-text-white;
  }

  &--secondary {
    background-color: rgba($ss-primary-color, 0.1);
    color: $ss-primary-color;
  }

  &--text {
    background-color: transparent;
    color: $ss-primary-color;
  }

  &--warn {
    background-color: $ss-error-color;
    color: $ss-text-white;
  }

  // 尺寸变体
  &--large {
    height: 96rpx;
    padding: 0 48rpx;
    font-size: $ss-font-lg;
    border-radius: $ss-radius-md;
  }

  &--medium {
    height: 80rpx;
    padding: 0 40rpx;
    font-size: $ss-font-base;
  }

  &--small {
    height: 64rpx;
    padding: 0 32rpx;
    font-size: $ss-font-sm;
  }

  &--mini {
    height: 52rpx;
    padding: 0 24rpx;
    font-size: $ss-font-sm;
    border-radius: $ss-radius-sm;
  }

  // 块级
  &--block {
    display: flex;
    width: 100%;
  }

  // 禁用状态
  &--disabled {
    opacity: 0.5;
    pointer-events: none;
  }

  // 加载状态
  &--loading {
    pointer-events: none;

    .ss-button__content {
      opacity: 0;
    }
  }

  // 加载动画
  &__loading {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
  }

  &__loading-icon {
    width: 32rpx;
    height: 32rpx;
    border: 3rpx solid currentColor;
    border-top-color: transparent;
    border-radius: 50%;
    animation: ss-button-spin 0.8s linear infinite;
  }

  &__content {
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

@keyframes ss-button-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
