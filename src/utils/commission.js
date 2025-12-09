import { useFinanceStore } from '@/store/finance'

/**
 * 抽成计算工具
 */

/**
 * 计算订单抽成
 * @param {number} orderAmount 订单金额
 * @param {object} config 抽成配置（可选，不传则使用store中的配置）
 * @returns {object} 抽成明细
 */
export function calculateOrderCommission(orderAmount, config = null) {
  const financeStore = useFinanceStore()
  const commissionConfig = config || financeStore.commissionConfig
  
  const orderTakerCommission = orderAmount * (commissionConfig.orderTakerRate / 100)
  const platformCommission = orderAmount * (commissionConfig.platformRate / 100)
  const totalCommission = orderTakerCommission + platformCommission
  const actualAmount = orderAmount - totalCommission
  
  return {
    orderAmount,              // 订单总金额
    orderTakerCommission,     // 接单员抽成
    platformCommission,       // 平台抽成
    totalCommission,          // 总抽成
    actualAmount             // 实际到账金额
  }
}

/**
 * 计算推荐奖励
 * @param {number} orderAmount 订单金额
 * @param {object} config 抽成配置（可选）
 * @returns {number} 推荐奖励金额
 */
export function calculateReferrerReward(orderAmount, config = null) {
  const financeStore = useFinanceStore()
  const commissionConfig = config || financeStore.commissionConfig
  
  return orderAmount * (commissionConfig.referrerRate / 100)
}

/**
 * 计算报账金额（接单员可报账的金额）
 * @param {number} orderAmount 订单金额
 * @param {object} config 抽成配置（可选）
 * @returns {number} 可报账金额
 */
export function calculateReimbursementAmount(orderAmount, config = null) {
  const commission = calculateOrderCommission(orderAmount, config)
  // 接单员可以报账的金额 = 订单金额 - 平台抽成
  return orderAmount - commission.platformCommission
}

