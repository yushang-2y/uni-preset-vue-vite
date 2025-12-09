import { ref } from 'vue'
import { useUserStore } from '@/store/user'
import * as userApi from '@/api/user'
import { checkPermission } from '@/utils/permission'

/**
 * 认证相关组合式函数
 */
export function useAuth() {
  const userStore = useUserStore()
  const loading = ref(false)
  const error = ref(null)

  /**
   * 登录
   */
  const login = async (username, password) => {
    loading.value = true
    error.value = null
    
    try {
      const res = await userApi.login({ username, password })
      
      // 保存token
      userStore.setToken(res.data.token)
      
      // 获取用户信息
      await fetchUserInfo()
      
      return res
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * 获取用户信息
   */
  const fetchUserInfo = async () => {
    try {
      const res = await userApi.getUserInfo()
      userStore.setUserInfo(res.data)
      
      // 获取实名认证状态
      await fetchRealNameAuthStatus()
      
      return res
    } catch (err) {
      throw err
    }
  }

  /**
   * 获取实名认证状态
   */
  const fetchRealNameAuthStatus = async () => {
    try {
      const res = await userApi.getRealNameAuthStatus()
      userStore.setRealNameAuth(res.data)
      return res
    } catch (err) {
      // 如果接口不存在或失败，不影响主流程
      console.warn('获取实名认证状态失败:', err)
    }
  }

  /**
   * 提交实名认证
   */
  const submitRealNameAuth = async (authData) => {
    loading.value = true
    error.value = null
    
    try {
      const res = await userApi.submitRealNameAuth(authData)
      userStore.setRealNameAuth({
        status: 'pending',
        ...authData
      })
      return res
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * 登出
   */
  const logout = () => {
    userStore.logout()
    uni.reLaunch({
      url: '/pages/user/profile'
    })
  }

  /**
   * 检查权限并跳转
   */
  const checkAndNavigate = (url, requiredPermissions, requireInternal = false, requireVerified = false) => {
    if (!checkPermission(requiredPermissions, requireInternal, requireVerified)) {
      uni.showToast({
        title: '无权限访问',
        icon: 'none'
      })
      return false
    }
    
    uni.navigateTo({ url })
    return true
  }

  return {
    loading,
    error,
    login,
    fetchUserInfo,
    submitRealNameAuth,
    logout,
    checkAndNavigate
  }
}

