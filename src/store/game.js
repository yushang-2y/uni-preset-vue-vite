import { defineStore } from 'pinia'

/**
 * 游戏业务状态管理
 * 管理热门游戏、订单、推荐官等电竞相关业务
 */
export const useGameStore = defineStore('game', {
  state: () => ({
    // 热门游戏列表
    hotGames: [],
    
    // 当前选中的游戏
    currentGame: null,
    
    // 电竞教练/服务列表
    coaches: [],
    
    // 订单列表
    orders: [],
    
    // 推荐官信息
    referrers: [],
    
    // 推荐关系
    referralRelations: []
  }),

  getters: {
    // 获取指定游戏的教练
    getCoachesByGame: (state) => (gameId) => {
      return state.coaches.filter(coach => coach.gameId === gameId)
    },
    
    // 获取用户的订单
    getUserOrders: (state) => (userId) => {
      return state.orders.filter(order => order.userId === userId)
    },
    
    // 获取接单员的订单
    getOrderTakerOrders: (state) => (orderTakerId) => {
      return state.orders.filter(order => order.orderTakerId === orderTakerId)
    }
  },

  actions: {
    // 设置热门游戏
    setHotGames(games) {
      this.hotGames = games
    },
    
    // 设置当前游戏
    setCurrentGame(game) {
      this.currentGame = game
    },
    
    // 设置教练列表
    setCoaches(coaches) {
      this.coaches = coaches
    },
    
    // 添加订单
    addOrder(order) {
      this.orders.unshift(order)
    },
    
    // 更新订单状态
    updateOrderStatus(orderId, status) {
      const order = this.orders.find(o => o.id === orderId)
      if (order) {
        order.status = status
        order.updatedAt = new Date().toISOString()
      }
    },
    
    // 添加推荐关系
    addReferralRelation(relation) {
      this.referralRelations.push(relation)
    }
  }
})

