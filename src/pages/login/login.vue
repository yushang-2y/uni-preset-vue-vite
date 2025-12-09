<template>
  <view class="login-container">
    <view class="login-form">
      <view class="title">登录</view>
      
      <view class="form-item">
        <label for="login-username" class="form-label">用户名/手机号</label>
        <input 
          id="login-username"
          name="username"
          v-model="form.username" 
          placeholder="请输入用户名/手机号" 
          title="用户名或手机号"
          class="input"
          aria-label="用户名或手机号"
        />
      </view>
      
      <view class="form-item">
        <label for="login-password" class="form-label">密码</label>
        <input 
          id="login-password"
          name="password"
          v-model="form.password" 
          type="password" 
          password
          placeholder="请输入密码" 
          title="密码"
          class="input"
          aria-label="密码"
        />
      </view>
      
      <button 
        class="login-btn" 
        :loading="loading"
        @click="handleLogin"
      >
        登录
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useAuth } from '@/composables/useAuth'

const { login, loading, error } = useAuth()

const form = ref({
  username: '',
  password: ''
})

const handleLogin = async () => {
  if (!form.value.username || !form.value.password) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }
  
  try {
    await login(form.value.username, form.value.password)
    uni.showToast({
      title: '登录成功',
      icon: 'success'
    })
    
    // 根据角色跳转
    setTimeout(() => {
      uni.reLaunch({
        url: '/pages/index/index'
      })
    }, 1500)
  } catch (err) {
    console.error('登录失败:', err)
    const errorMessage = err.message || err.errMsg || '登录失败，请检查用户名和密码'
    uni.showToast({
      title: errorMessage,
      icon: 'none',
      duration: 3000
    })
  }
}

</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
}

.login-form {
  width: 100%;
  max-width: 600rpx;
  background: #fff;
  border-radius: 20rpx;
  padding: 60rpx 40rpx;
  box-shadow: 0 10rpx 40rpx rgba(0, 0, 0, 0.1);
}

.title {
  font-size: 48rpx;
  font-weight: bold;
  text-align: center;
  margin-bottom: 60rpx;
  color: #333;
}

.form-item {
  margin-bottom: 30rpx;
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 10rpx;
  font-weight: 500;
}

.input {
  width: 100%;
  height: 88rpx;
  padding: 0 30rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.login-btn {
  width: 100%;
  height: 88rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 10rpx;
  margin-top: 40rpx;
  font-size: 32rpx;
}

.register-link {
  text-align: center;
  margin-top: 40rpx;
  color: #667eea;
  font-size: 26rpx;
}
</style>

