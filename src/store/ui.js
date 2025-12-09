import { defineStore } from 'pinia'

/**
 * 全局 UI 显示控制
 * 仅在前端本地生效，实际环境建议由后端下发配置
 */
export const useUiStore = defineStore('ui', {
  state: () => ({
    // 首页板块显示控制
    darkzoneVisible: true,     // 暗区突围板块（商品展示）
    deltaVisible: true,        // 三角洲板块（完整首页）

    // 公示板块（原首页中下两个排名模块）
    publicBoardVisible: true,

    // 充值板块
    rechargeVisible: true,

    // 客服信息
    customerService: {
      wechat: '',              // 客服微信
      qrcode: ''               // 客服微信二维码URL
    },

    // 接单员等级时间差配置（单位：分钟）
    orderTakerLevelDelay: {
      gold: 0,      // 金牌：立即看到（0分钟）
      silver: 5,    // 银牌：5分钟后看到
      bronze: 10    // 铜牌：10分钟后看到
    }
  }),

  actions: {
    setVisibility(key, visible) {
      if (Object.prototype.hasOwnProperty.call(this, key)) {
        this[key] = visible
        // 简单持久化到本地
        const cache = {
          darkzoneVisible: this.darkzoneVisible,
          deltaVisible: this.deltaVisible,
          publicBoardVisible: this.publicBoardVisible,
          rechargeVisible: this.rechargeVisible,
          customerService: this.customerService,
          orderTakerLevelDelay: this.orderTakerLevelDelay
        }
        uni.setStorageSync('ui_visibility', cache)
      }
    },

    // 设置客服信息
    setCustomerService(wechat, qrcode) {
      this.customerService.wechat = wechat || ''
      this.customerService.qrcode = qrcode || ''
      // 持久化到本地
      const cache = uni.getStorageSync('ui_visibility') || {}
      cache.customerService = this.customerService
      uni.setStorageSync('ui_visibility', cache)
    },

    // 设置接单员等级时间差配置
    setOrderTakerLevelDelay(gold, silver, bronze) {
      this.orderTakerLevelDelay.gold = gold || 0
      this.orderTakerLevelDelay.silver = silver || 5
      this.orderTakerLevelDelay.bronze = bronze || 10
      // 持久化到本地
      const cache = uni.getStorageSync('ui_visibility') || {}
      cache.orderTakerLevelDelay = this.orderTakerLevelDelay
      uni.setStorageSync('ui_visibility', cache)
    },

    // 从本地加载配置
    restoreFromStorage() {
      const cache = uni.getStorageSync('ui_visibility')
      if (cache && typeof cache === 'object') {
        Object.assign(this, cache)
        // 确保 customerService 结构完整
        if (!this.customerService || typeof this.customerService !== 'object') {
          this.customerService = {
            wechat: '',
            qrcode: ''
          }
        }
        // 确保 orderTakerLevelDelay 结构完整
        if (!this.orderTakerLevelDelay || typeof this.orderTakerLevelDelay !== 'object') {
          this.orderTakerLevelDelay = {
            gold: 0,
            silver: 5,
            bronze: 10
          }
        }
      }
    }
  }
})


