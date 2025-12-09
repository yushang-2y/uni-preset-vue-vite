import { get, post, put, del } from './request'
import { useUserStore } from '@/store/user'
import apiConfig from '@/config/api'

const BASE_URL = apiConfig.baseUrl

/**
 * 商品相关API
 */

/**
 * 获取商品列表
 */
export function getProducts(params = {}) {
  return get('/products', params)
}

/**
 * 获取商品详情
 */
export function getProductDetail(productId) {
  return get(`/products/${productId}`)
}

/**
 * 创建商品（管理员）
 */
export function createProduct(data) {
  return post('/products', data)
}

/**
 * 更新商品（管理员）
 */
export function updateProduct(productId, data) {
  return put(`/products/${productId}`, data)
}

/**
 * 删除商品（管理员）
 */
export function deleteProduct(productId) {
  return del(`/products/${productId}`)
}

/**
 * 购买商品
 */
export function purchaseProduct(productId, quantity = 1) {
  return post(`/products/${productId}/purchase`, { quantity })
}

/**
 * 上传商品图片
 */
export function uploadProductImage(filePath) {
  const userStore = useUserStore()
  
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: BASE_URL + '/products/upload-image',
      filePath,
      name: 'image',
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
      fail: (error) => {
        reject(new Error(error.errMsg || '上传失败'))
      }
    })
  })
}

/**
 * 生成商品二维码（一级管理员）
 * @param {number|string} productId 商品ID
 * @returns {Promise} 返回二维码图片URL或base64
 */
export function generateProductQRCode(productId) {
  return post(`/products/${productId}/qrcode`)
}
