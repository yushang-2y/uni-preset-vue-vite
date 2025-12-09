/**
 * API 配置文件
 * 可以根据开发环境切换不同的 API 地址
 */

// 开发环境配置
const config = {
  // 生产环境 API 地址
  production: 'https://scfrvpjsuole.sealoshzh.site/api',
  
  // 本地开发环境 API 地址
  // 注意：微信小程序不支持 localhost，必须使用局域网 IP
  // 请根据您的后端服务端口修改端口号（常见端口：3000, 8000, 8080）
  development: 'http://10.150.9.18:8080/api',  // 局域网 IP + 端口 8080
  
  // 测试环境 API 地址（可选）
  // test: 'https://test-api.example.com/api'
}

/**
 * 是否启用本地开发模式
 * 设置为 true 时，微信小程序也会使用本地开发地址
 * 设置为 false 时，微信小程序使用生产环境地址
 */
const USE_LOCAL_DEV = false  // false = 使用生产环境，true = 使用本地开发环境

/**
 * 获取当前环境的 API 基础地址
 */
export function getBaseUrl() {
  // #ifdef MP-WEIXIN
  // 微信小程序环境：根据 USE_LOCAL_DEV 配置决定使用开发或生产地址
  // 注意：微信小程序不支持 localhost，必须使用局域网 IP
  if (USE_LOCAL_DEV) {
    console.log('🔧 使用本地开发环境:', config.development)
    return config.development
  }
  console.log('🌐 使用生产环境:', config.production)
  return config.production
  // #endif
  
  // #ifdef H5
  // H5 环境：可以根据环境变量切换
  if (process.env.NODE_ENV === 'development') {
    console.log('🔧 使用本地开发环境:', config.development)
    return config.development
  }
  console.log('🌐 使用生产环境:', config.production)
  return config.production
  // #endif
  
  // 默认使用生产环境
  return config.production
}

export default {
  baseUrl: getBaseUrl(),
  timeout: 10000, // 请求超时时间（毫秒）
}

