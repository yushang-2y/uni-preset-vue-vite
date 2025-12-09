import { USER_ROLES } from './constants'

/**
 * 角色工具函数
 */

/**
 * 获取角色显示名称
 */
export function getRoleName(role) {
  const roleMap = {
    [USER_ROLES.ADMIN]: '一级管理员',
    [USER_ROLES.SUB_ADMIN]: '二级管理员',
    [USER_ROLES.MANAGER]: '管理层',
    [USER_ROLES.ORDER_TAKER]: '接单员',
    [USER_ROLES.CUSTOMER]: '客户'
  }
  return roleMap[role] || '未知角色'
}

/**
 * 获取角色权限列表
 */
export function getRolePermissions(role) {
  const { PERMISSIONS } = require('./constants')
  
  const rolePermissionMap = {
    [USER_ROLES.ADMIN]: [
      PERMISSIONS.VIEW_ALL_ORDERS,
      PERMISSIONS.VIEW_FINANCE,
      PERMISSIONS.MANAGE_USERS,
      PERMISSIONS.MANAGE_COMMISSION,
      PERMISSIONS.APPROVE_REIMBURSEMENT
    ],
    // 二级管理员继承原管理员权限（不单独区分）
    [USER_ROLES.SUB_ADMIN]: [
      PERMISSIONS.VIEW_ALL_ORDERS,
      PERMISSIONS.VIEW_FINANCE,
      PERMISSIONS.MANAGE_USERS,
      PERMISSIONS.MANAGE_COMMISSION,
      PERMISSIONS.APPROVE_REIMBURSEMENT
    ],
    [USER_ROLES.MANAGER]: [
      PERMISSIONS.VIEW_ALL_ORDERS,
      PERMISSIONS.VIEW_FINANCE,
      PERMISSIONS.APPROVE_REIMBURSEMENT
    ],
    [USER_ROLES.ORDER_TAKER]: [
      PERMISSIONS.VIEW_OWN_ORDERS,
      PERMISSIONS.ACCEPT_ORDER,
      PERMISSIONS.SUBMIT_REIMBURSEMENT
    ],
    [USER_ROLES.CUSTOMER]: [
      PERMISSIONS.PLACE_ORDER,
      PERMISSIONS.RECHARGE,
      PERMISSIONS.VIEW_OWN_PURCHASES
    ]
  }
  
  return rolePermissionMap[role] || []
}

