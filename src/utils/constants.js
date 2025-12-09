/**
 * 系统常量定义
 */

// 用户角色
export const USER_ROLES = {
  ADMIN: 'admin',             // 一级管理员（原管理员）
  SUB_ADMIN: 'sub_admin',     // 二级管理员
  MANAGER: 'manager',         // 管理层（保留兼容）
  ORDER_TAKER: 'order_taker', // 接单员
  CUSTOMER: 'customer'        // 客户
}

// 实名认证状态
export const AUTH_STATUS = {
  UNVERIFIED: 'unverified', // 未认证
  PENDING: 'pending',       // 审核中
  VERIFIED: 'verified',     // 已认证
  REJECTED: 'rejected'      // 已拒绝
}

// 订单状态
export const ORDER_STATUS = {
  PENDING: 'pending',       // 待接单
  ACCEPTED: 'accepted',     // 已接单
  IN_PROGRESS: 'in_progress', // 进行中
  COMPLETED: 'completed',   // 已完成
  CANCELLED: 'cancelled'    // 已取消
}

// 支付状态
export const PAYMENT_STATUS = {
  PENDING: 'pending',       // 待支付
  PAID: 'paid',             // 已支付
  FAILED: 'failed',         // 支付失败
  REFUNDED: 'refunded'      // 已退款
}

// 报账状态
export const REIMBURSEMENT_STATUS = {
  PENDING: 'pending',       // 待审核
  APPROVED: 'approved',     // 已通过
  REJECTED: 'rejected'      // 已拒绝
}

// 权限标识
export const PERMISSIONS = {
  // 管理层权限
  VIEW_ALL_ORDERS: 'view_all_orders',
  VIEW_FINANCE: 'view_finance',
  MANAGE_USERS: 'manage_users',
  MANAGE_COMMISSION: 'manage_commission',
  APPROVE_REIMBURSEMENT: 'approve_reimbursement',
  
  // 接单员权限
  VIEW_OWN_ORDERS: 'view_own_orders',
  ACCEPT_ORDER: 'accept_order',
  SUBMIT_REIMBURSEMENT: 'submit_reimbursement',
  
  // 客户权限
  PLACE_ORDER: 'place_order',
  RECHARGE: 'recharge',
  VIEW_OWN_PURCHASES: 'view_own_purchases'
}

// 支付方式
export const PAYMENT_METHODS = {
  WECHAT: 'wechat',
  ALIPAY: 'alipay',
  STAR_COINS: 'star_coins'  // 棠币
}

// 接单员等级
export const ORDER_TAKER_LEVELS = {
  GOLD: 'gold',       // 金牌
  SILVER: 'silver',   // 银牌
  BRONZE: 'bronze'    // 铜牌
}

// 接单员等级名称映射
export const ORDER_TAKER_LEVEL_NAMES = {
  [ORDER_TAKER_LEVELS.GOLD]: '金牌',
  [ORDER_TAKER_LEVELS.SILVER]: '银牌',
  [ORDER_TAKER_LEVELS.BRONZE]: '铜牌'
}

