import { defineStore } from 'pinia'

/**
 * 用户状态管理
 * 管理用户信息、角色、权限、实名认证状态
 */
export const useUserStore = defineStore('user', {
  state: () => ({
    // 用户基本信息
    userInfo: null,
    token: '',
    
    // 角色信息
    role: null, // 'admin' | 'sub_admin' | 'manager' | 'order_taker' | 'customer'
    
    // 权限列表
    permissions: [],
    
    // 实名认证状态
    realNameAuth: {
      status: 'unverified', // 'unverified' | 'pending' | 'verified' | 'rejected'
      realName: '',
      idCard: '',
      idCardFront: '',
      idCardBack: '',
      verifiedAt: null
    },
    
    // 内外部标识
    isInternal: false, // true: 内部人员, false: 外部客户
    
    // 棠币余额
    starCoins: 0,
    
    // 接单员收入余额（已完成订单的收入，可提现）
    incomeBalance: 0,
    
    // 接单员等级
    orderTakerLevel: null // 'gold' | 'silver' | 'bronze' | null
  }),

  getters: {
    // 是否为一级管理员
    isPrimaryAdmin: (state) => state.role === 'admin',
    
    // 是否为二级管理员
    isSecondaryAdmin: (state) => state.role === 'sub_admin',
    
    // 是否为管理层（包含一二级管理员和原管理层）
    isManager: (state) => {
      return (
        state.role === 'admin' ||
        state.role === 'sub_admin' ||
        state.role === 'manager'
      )
    },
    
    // 是否为接单员
    isOrderTaker: (state) => {
      return state.role === 'order_taker'
    },
    
    // 是否为客户
    isCustomer: (state) => {
      return state.role === 'customer'
    },
    
    // 是否已实名认证
    isVerified: (state) => {
      return state.realNameAuth.status === 'verified'
    },
    
    // 获取接单员等级名称
    orderTakerLevelName: (state) => {
      if (!state.orderTakerLevel) return ''
      const levelNames = {
        gold: '金牌',
        silver: '银牌',
        bronze: '铜牌'
      }
      return levelNames[state.orderTakerLevel] || ''
    },
    
    // 是否有某个权限
    hasPermission: (state) => (permission) => {
      return state.permissions.includes(permission)
    }
  },

  actions: {
    // 设置用户信息
    setUserInfo(userInfo) {
      this.userInfo = userInfo
      this.role = userInfo.role
      this.isInternal = userInfo.isInternal || false
      this.permissions = userInfo.permissions || []
    },
    
    // 设置token
    setToken(token) {
      this.token = token
      uni.setStorageSync('token', token)
    },
    
    // 设置实名认证信息
    setRealNameAuth(authInfo) {
      this.realNameAuth = { ...this.realNameAuth, ...authInfo }
    },
    
    // 设置棠币余额
    setStarCoins(amount) {
      this.starCoins = amount
    },
    
    // 更新棠币（增加或减少）
    updateStarCoins(amount) {
      this.starCoins += amount
    },
    
    // 设置接单员收入余额
    setIncomeBalance(amount) {
      this.incomeBalance = amount
    },
    
    // 更新接单员收入余额（增加或减少）
    updateIncomeBalance(amount) {
      this.incomeBalance += amount
    },
    
    // 登出
    logout() {
      this.userInfo = null
      this.token = ''
      this.role = null
      this.permissions = []
      this.realNameAuth = {
        status: 'unverified',
        realName: '',
        idCard: '',
        idCardFront: '',
        idCardBack: '',
        verifiedAt: null
      }
      this.isInternal = false
      this.starCoins = 0
      this.incomeBalance = 0
      uni.removeStorageSync('token')
    }
  }
})

