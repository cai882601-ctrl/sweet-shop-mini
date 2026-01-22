import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 用户信息
  const userInfo = ref<{
    openid: string
    nickname: string
    avatar: string
    phone: string
    memberLevel: number
    points: number
  } | null>(null)

  // 是否已登录
  const isLoggedIn = computed(() => !!userInfo.value?.openid)

  // 会员等级名称
  const memberLevelName = computed(() => {
    const levels = ['普通会员', '银卡会员', '金卡会员', '黑卡会员']
    return levels[userInfo.value?.memberLevel || 0]
  })

  // 设置用户信息
  function setUserInfo(info: typeof userInfo.value) {
    userInfo.value = info
  }

  // 清除用户信息
  function clearUserInfo() {
    userInfo.value = null
  }

  return {
    userInfo,
    isLoggedIn,
    memberLevelName,
    setUserInfo,
    clearUserInfo
  }
})
