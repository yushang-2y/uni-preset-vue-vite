import { useUserStore } from '@/store/user'
import apiConfig from '@/config/api'

/**
 * 请求封装
 * 统一处理token、错误处理等
 */

const BASE_URL = apiConfig.baseUrl

/**
 * 请求拦截器
 */
function requestInterceptor(options) {
  const userStore = useUserStore()
  
  // 初始化header
  options.header = options.header || {}
  
  // 添加token（登录接口不需要token）
  if (userStore.token && !options.url.includes('/auth/login')) {
    options.header.Authorization = `Bearer ${userStore.token}`
  }
  
  // 添加通用header（确保Content-Type存在）
  options.header = {
    'Content-Type': 'application/json',
    ...options.header
  }
  
  // 记录请求信息用于调试
  console.log('请求拦截器:', {
    url: options.url,
    method: options.method,
    hasToken: !!userStore.token,
    header: options.header
  })
  
  return options
}

/**
 * 响应拦截器
 */
function responseInterceptor(response) {
  const { statusCode, data } = response
  
  // 记录响应信息用于调试
  console.log('响应拦截器:', { statusCode, data })
  
  // HTTP状态码检查
  if (statusCode >= 200 && statusCode < 300) {
    // 检查数据是否存在
    if (!data) {
      console.error('响应数据为空:', response)
      return Promise.reject(new Error('服务器返回数据为空'))
    }
    
    // 业务状态码检查
    if (data.code === 200 || data.success === true) {
      return Promise.resolve(data)
    } else {
      // 业务错误
      const errorMessage = data.message || data.msg || '请求失败'
      const error = new Error(errorMessage)
      error.code = data.code
      console.error('业务错误:', errorMessage, data)
      return Promise.reject(error)
    }
  } else if (statusCode === 401) {
    // token过期，清除登录状态
    const userStore = useUserStore()
    userStore.logout()
    uni.reLaunch({
      url: '/pages/user/profile'
    })
    return Promise.reject(new Error('登录已过期，请重新登录'))
  } else {
    const errorMsg = data?.message || data?.msg || `请求失败: ${statusCode}`
    console.error('HTTP错误:', statusCode, errorMsg)
    return Promise.reject(new Error(errorMsg))
  }
}

/**
 * 通用请求方法
 */
export function request(options) {
  return new Promise((resolve, reject) => {
    // 确保URL是完整的绝对路径
    let url = options.url
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = BASE_URL + url
    }
    
    // 请求拦截 - 确保使用拼接后的完整URL
    const finalOptions = requestInterceptor({
      ...options,  // 先展开options的所有属性
      url,         // 然后用拼接后的完整URL覆盖，确保不会被options中的url覆盖
      method: options.method || 'GET'
    })
    
    uni.request({
      ...finalOptions,
      timeout: 10000, // 设置超时时间为10秒
      success: (response) => {
        responseInterceptor(response)
          .then(resolve)
          .catch(reject)
      },
      fail: (error) => {
        console.error('请求失败:', {
          error,
          url: finalOptions.url,
          method: finalOptions.method,
          errMsg: error.errMsg
        })
        
        // 提供更友好的错误提示
        let errorMessage = '网络请求失败'
        const isLocalDev = finalOptions.url.includes('10.150.9.18') || finalOptions.url.includes('localhost')
        
        if (error.errMsg) {
          if (error.errMsg.includes('timeout') || error.errMsg.includes('超时')) {
            errorMessage = '请求超时，请检查网络连接后重试'
          } else if (error.errMsg.includes('CONNECTION_REFUSED') || error.errMsg.includes('refused')) {
            if (isLocalDev) {
              errorMessage = '❌ 无法连接到本地后端服务器\n\n可能的原因：\n1. 后端服务未启动\n2. 后端服务只监听 localhost，未监听 0.0.0.0\n3. 防火墙阻止了连接\n\n解决方案：\n1. 确保后端服务监听 0.0.0.0:8080（不是 127.0.0.1）\n2. 检查后端服务是否正在运行\n3. 或切换到生产环境（修改 src/config/api.js 中 USE_LOCAL_DEV = false）'
            } else {
              errorMessage = '连接被拒绝，请检查：\n1. 后端服务器是否正常运行\n2. API地址是否正确\n3. 网络连接是否正常'
            }
          } else if (error.errMsg.includes('CONNECTION_RESET') || error.errMsg.includes('reset')) {
            errorMessage = '连接被重置，可能是服务器无法访问。请检查：\n1. 后端服务器是否正常运行\n2. API地址是否正确\n3. 网络连接是否正常'
          } else if (error.errMsg.includes('fail')) {
            if (isLocalDev) {
              errorMessage = '❌ 本地开发服务器连接失败\n\n请检查：\n1. 后端服务是否运行在 0.0.0.0:8080（不是 127.0.0.1）\n2. 防火墙是否允许 8080 端口\n3. 或切换到生产环境（USE_LOCAL_DEV = false）'
            } else {
              errorMessage = '网络请求失败，请检查：\n1. 网络连接是否正常\n2. 后端服务是否可访问\n3. 在微信开发者工具中：详情 -> 本地设置 -> 不校验合法域名（开发环境）'
            }
          } else {
            errorMessage = error.errMsg
          }
        }
        
        reject(new Error(errorMessage))
      }
    })
  })
}

/**
 * GET请求
 */
export function get(url, params = {}) {
  const queryString = Object.keys(params)
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
    .join('&')
  
  return request({
    url: queryString ? `${url}?${queryString}` : url,
    method: 'GET'
  })
}

/**
 * POST请求
 */
export function post(url, data = {}) {
  return request({
    url,
    method: 'POST',
    data
  })
}

/**
 * PUT请求
 */
export function put(url, data = {}) {
  return request({
    url,
    method: 'PUT',
    data
  })
}

/**
 * DELETE请求
 */
export function del(url, data = {}) {
  return request({
    url,
    method: 'DELETE',
    data
  })
}

