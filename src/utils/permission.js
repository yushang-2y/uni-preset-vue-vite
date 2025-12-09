import { useUserStore } from '@/store/user'
import { PERMISSIONS } from './constants'

/**
 * 权限控制工具
 */

/**
 * 检查用户是否有指定权限
 * @param {string} permission 权限标识
 * @returns {boolean}
 */
export function hasPermission(permission) {
  const userStore = useUserStore()
  return userStore.hasPermission(permission)
}

/**
 * 检查用户是否为管理层
 * @returns {boolean}
 */
export function isManager() {
  const userStore = useUserStore()
  return userStore.isManager
}

/**
 * 是否为一级管理员
 */
export function isPrimaryAdmin() {
  const userStore = useUserStore()
  return userStore.isPrimaryAdmin
}

/**
 * 是否为二级管理员
 */
export function isSecondaryAdmin() {
  const userStore = useUserStore()
  return userStore.isSecondaryAdmin
}

/**
 * 检查用户是否为接单员
 * @returns {boolean}
 */
export function isOrderTaker() {
  const userStore = useUserStore()
  return userStore.isOrderTaker
}

/**
 * 检查用户是否为客户
 * @returns {boolean}
 */
export function isCustomer() {
  const userStore = useUserStore()
  return userStore.isCustomer
}

/**
 * 检查用户是否为内部人员
 * @returns {boolean}
 */
export function isInternal() {
  const userStore = useUserStore()
  return userStore.isInternal
}

/**
 * 检查用户是否已实名认证
 * @returns {boolean}
 */
export function isVerified() {
  const userStore = useUserStore()
  return userStore.isVerified
}

/**
 * 权限守卫 - 用于页面跳转前检查
 * @param {string|string[]} requiredPermissions 需要的权限（可以是单个权限或权限数组）
 * @param {boolean} requireInternal 是否需要内部人员身份
 * @param {boolean} requireVerified 是否需要实名认证
 * @returns {boolean} 是否有权限
 */
export function checkPermission(requiredPermissions, requireInternal = false, requireVerified = false) {
  const userStore = useUserStore()
  
  // 检查是否登录
  if (!userStore.token) {
    return false
  }
  
  // 检查内部人员身份
  if (requireInternal && !userStore.isInternal) {
    return false
  }
  
  // 检查实名认证
  if (requireVerified && !userStore.isVerified) {
    return false
  }
  
  // 检查权限
  if (requiredPermissions) {
    const permissions = Array.isArray(requiredPermissions) 
      ? requiredPermissions 
      : [requiredPermissions]
    
    const hasAllPermissions = permissions.every(perm => userStore.hasPermission(perm))
    if (!hasAllPermissions) {
      return false
    }
  }
  
  return true
}

