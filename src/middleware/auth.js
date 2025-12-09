import { useUserStore } from '@/store/user'
import { checkPermission } from '@/utils/permission'

/**
 * 认证中间件
 * 用于页面访问权限控制
 */

/**
 * 需要登录
 */
export function requireAuth(to, from, next) {
  const userStore = useUserStore()
  
  if (!userStore.token) {
    uni.showToast({
      title: '请先登录',
      icon: 'none'
    })
    uni.reLaunch({
      url: '/pages/user/profile'
    })
    return false
  }
  
  return true
}

/**
 * 需要内部人员身份
 */
export function requireInternal(to, from, next) {
  if (!requireAuth(to, from, next)) {
    return false
  }
  
  const userStore = useUserStore()
  
  if (!userStore.isInternal) {
    uni.showToast({
      title: '仅内部人员可访问',
      icon: 'none'
    })
    uni.navigateBack()
    return false
  }
  
  return true
}

/**
 * 需要管理层权限
 */
export function requireManager(to, from, next) {
  if (!requireInternal(to, from, next)) {
    return false
  }
  
  const userStore = useUserStore()
  
  if (!userStore.isManager) {
    uni.showToast({
      title: '仅管理层可访问',
      icon: 'none'
    })
    uni.navigateBack()
    return false
  }
  
  return true
}

/**
 * 需要实名认证
 */
export function requireVerified(to, from, next) {
  if (!requireAuth(to, from, next)) {
    return false
  }
  
  const userStore = useUserStore()
  
  if (!userStore.isVerified) {
    uni.showModal({
      title: '提示',
      content: '该功能需要实名认证，是否前往认证？',
      success: (res) => {
        if (res.confirm) {
          uni.navigateTo({
            url: '/pages/user/real-name-auth'
          })
        }
      }
    })
    return false
  }
  
  return true
}

/**
 * 权限守卫工厂函数
 */
export function createPermissionGuard(requiredPermissions, requireInternal = false, requireVerified = false) {
  return (to, from, next) => {
    if (!checkPermission(requiredPermissions, requireInternal, requireVerified)) {
      uni.showToast({
        title: '无权限访问',
        icon: 'none'
      })
      uni.navigateBack()
      return false
    }
    return true
  }
}

