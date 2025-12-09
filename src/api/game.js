import { get, post, put } from './request'

/**
 * 游戏业务相关API
 */

/**
 * 获取热门游戏列表
 */
export function getHotGames() {
  return get('/game/hot-games')
}

/**
 * 获取游戏详情
 */
export function getGameDetail(gameId) {
  return get(`/game/${gameId}`)
}

/**
 * 获取电竞教练/服务列表
 */
export function getCoaches(params = {}) {
  return get('/game/coaches', params)
}

/**
 * 获取教练详情
 */
export function getCoachDetail(coachId) {
  return get(`/game/coaches/${coachId}`)
}

/**
 * 创建订单
 */
export function createOrder(data) {
  return post('/game/orders', data)
}

/**
 * 获取订单列表
 */
export function getOrders(params = {}) {
  return get('/game/orders', params)
}

/**
 * 获取订单详情
 */
export function getOrderDetail(orderId) {
  return get(`/game/orders/${orderId}`)
}

/**
 * 接单员接单
 */
export function acceptOrder(orderId) {
  return post(`/game/orders/${orderId}/accept`)
}

/**
 * 更新订单状态
 */
export function updateOrderStatus(orderId, status) {
  return put(`/game/orders/${orderId}/status`, { status })
}

/**
 * 获取推荐官信息
 */
export function getReferrers() {
  return get('/game/referrers')
}

/**
 * 创建推荐关系
 */
export function createReferralRelation(data) {
  return post('/game/referral', data)
}

/**
 * 获取推荐奖励记录
 */
export function getReferralRewards(params = {}) {
  return get('/game/referral/rewards', params)
}

