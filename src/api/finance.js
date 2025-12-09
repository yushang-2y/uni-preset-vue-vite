import { post, get } from './request'

/**
 * 财务相关API
 */

/**
 * 充值 - 创建充值订单
 */
export function createRechargeOrder(data) {
  return post('/finance/recharge', data)
}

/**
 * 充值 - 查询充值记录
 */
export function getRechargeRecords(params = {}) {
  return get('/finance/recharge/records', params)
}

/**
 * 购买 - 创建购买订单
 */
export function createPurchaseOrder(data) {
  return post('/finance/purchase', data)
}

/**
 * 购买 - 查询购买记录
 */
export function getPurchaseRecords(params = {}) {
  return get('/finance/purchase/records', params)
}

/**
 * 报账 - 提交报账申请
 */
export function submitReimbursement(data) {
  return post('/finance/reimbursement', data)
}

/**
 * 报账 - 查询报账记录
 */
export function getReimbursementRecords(params = {}) {
  return get('/finance/reimbursement/records', params)
}

/**
 * 报账 - 审核报账（管理层）
 */
export function approveReimbursement(id, data) {
  return post(`/finance/reimbursement/${id}/approve`, data)
}

/**
 * 获取财务统计数据
 */
export function getFinanceStatistics(params = {}) {
  return get('/finance/statistics', params)
}

/**
 * 获取抽成配置
 */
export function getCommissionConfig() {
  return get('/finance/commission/config')
}

/**
 * 更新抽成配置（管理层）
 */
export function updateCommissionConfig(data) {
  return post('/finance/commission/config', data)
}

/**
 * 获取客户本月消费排名
 */
export function getCustomerConsumptionRanking() {
  return get('/finance/ranking/customer-consumption')
}

/**
 * 获取接单员本月收入排名
 */
export function getOrderTakerIncomeRanking() {
  return get('/finance/ranking/order-taker-income')
}

/**
 * 获取接单员收入余额
 */
export function getOrderTakerIncomeBalance() {
  return get('/finance/order-taker/income-balance')
}

/**
 * 接单员提现
 */
export function withdrawIncome(data) {
  return post('/finance/order-taker/withdraw', data)
}

/**
 * 获取提现记录
 */
export function getWithdrawRecords(params = {}) {
  return get('/finance/order-taker/withdraw-records', params)
}

