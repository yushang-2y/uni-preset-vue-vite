import { defineStore } from 'pinia'

/**
 * 财务状态管理
 * 管理充值、购买、抽成、报账等财务相关数据
 */
export const useFinanceStore = defineStore('finance', {
  state: () => ({
    // 充值记录
    rechargeRecords: [],
    
    // 购买记录
    purchaseRecords: [],
    
    // 报账记录
    reimbursementRecords: [],
    
    // 抽成配置
    commissionConfig: {
      // 接单员抽成比例（百分比）
      orderTakerRate: 10,
      // 推荐官拉新奖励比例
      referrerRate: 5,
      // 平台抽成比例
      platformRate: 15
    },
    
    // 统计数据
    statistics: {
      totalRecharge: 0,      // 总充值金额
      totalPurchase: 0,      // 总购买金额
      totalCommission: 0,    // 总抽成金额
      totalReimbursement: 0  // 总报账金额
    }
  }),

  getters: {
    // 计算订单抽成
    calculateCommission: (state) => (orderAmount) => {
      const { orderTakerRate, platformRate } = state.commissionConfig
      return {
        orderTaker: orderAmount * (orderTakerRate / 100),
        platform: orderAmount * (platformRate / 100),
        total: orderAmount * ((orderTakerRate + platformRate) / 100)
      }
    },
    
    // 计算推荐奖励
    calculateReferrerReward: (state) => (orderAmount) => {
      return orderAmount * (state.commissionConfig.referrerRate / 100)
    }
  },

  actions: {
    // 设置抽成配置
    setCommissionConfig(config) {
      this.commissionConfig = { ...this.commissionConfig, ...config }
    },
    
    // 添加充值记录
    addRechargeRecord(record) {
      this.rechargeRecords.unshift(record)
      this.statistics.totalRecharge += record.amount
    },
    
    // 添加购买记录
    addPurchaseRecord(record) {
      this.purchaseRecords.unshift(record)
      this.statistics.totalPurchase += record.amount
    },
    
    // 添加报账记录
    addReimbursementRecord(record) {
      this.reimbursementRecords.unshift(record)
      this.statistics.totalReimbursement += record.amount
    },
    
    // 更新统计数据
    updateStatistics(stats) {
      this.statistics = { ...this.statistics, ...stats }
    }
  }
})

