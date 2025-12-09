import { post, get, put, del } from './request'
import { useUserStore } from '@/store/user'
import apiConfig from '@/config/api'

/**
 * 用户相关API
 */

/**
 * 登录
 */
export function login(data) {
  return post('/auth/login', data)
}

/**
 * 注册
 */
export function register(data) {
  return post('/auth/register', data)
}

/**
 * 获取用户信息
 */
export function getUserInfo() {
  return get('/user/info')
}

/**
 * 更新用户信息
 */
export function updateUserInfo(data) {
  return put('/user/info', data)
}

/**
 * 实名认证 - 提交认证信息
 */
export function submitRealNameAuth(data) {
  return post('/user/real-name-auth', data)
}

/**
 * 实名认证 - 查询认证状态
 */
export function getRealNameAuthStatus() {
  return get('/user/real-name-auth/status')
}

/**
 * 上传身份证照片
 */
export function uploadIdCard(filePath, type) {
  const userStore = useUserStore()
  
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: apiConfig.baseUrl + '/user/upload-id-card',
      filePath,
      name: 'file',
      formData: {
        type // 'front' | 'back'
      },
      header: {
        Authorization: userStore.token ? `Bearer ${userStore.token}` : ''
      },
      success: (res) => {
        try {
          const data = JSON.parse(res.data)
          if (data.code === 200 || data.success) {
            resolve(data)
          } else {
            reject(new Error(data.message || '上传失败'))
          }
        } catch (e) {
          reject(new Error('上传失败'))
        }
      },
      fail: reject
    })
  })
}

/**
 * 管理员修改密码
 */
export function updateAdminPassword(data) {
  return post('/admin/update-password', data)
}

/**
 * 管理员注册接单员
 */
export function registerOrderTaker(data) {
  return post('/admin/register-order-taker', data)
}

/**
 * 管理员删除接单员
 */
export function deleteOrderTaker(userId) {
  return del(`/admin/order-taker/${userId}`)
}

/**
 * 获取接单员列表（管理员）
 */
export function getOrderTakerList(params = {}) {
  return get('/admin/order-takers', params)
}

/**
 * 注册二级管理员（由一级管理员操作）
 */
export function registerSubAdmin(data) {
  return post('/admin/register-sub-admin', data)
}

/**
 * 删除二级管理员
 */
export function deleteSubAdmin(userId) {
  return del(`/admin/sub-admin/${userId}`)
}

/**
 * 获取二级管理员列表
 */
export function getSubAdminList(params = {}) {
  return get('/admin/sub-admins', params)
}

/**
 * 设置接单员等级（管理员）
 */
export function setOrderTakerLevel(userId, level) {
  return post(`/admin/order-taker/${userId}/level`, { level })
}

/**
 * 获取接单员等级时间差配置
 */
export function getOrderTakerLevelDelayConfig() {
  return get('/admin/order-taker/level-delay-config')
}

/**
 * 更新接单员等级时间差配置（管理员）
 */
export function updateOrderTakerLevelDelayConfig(data) {
  return post('/admin/order-taker/level-delay-config', data)
}

