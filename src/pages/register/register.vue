<template>
  <view class="register-container">
    <view class="register-form">
      <view class="title">注册</view>
      
      <view class="form-item">
        <label for="username" class="form-label">用户名</label>
        <input 
          id="username"
          name="username"
          v-model="form.username" 
          placeholder="请输入用户名" 
          title="用户名"
          class="input"
          aria-label="用户名"
        />
      </view>
      
      <view class="form-item">
        <label for="phone" class="form-label">手机号</label>
        <input 
          id="phone"
          name="phone"
          v-model="form.phone" 
          type="number" 
          placeholder="请输入手机号" 
          title="手机号"
          class="input"
          maxlength="11"
          aria-label="手机号"
        />
      </view>
      
      <view class="form-item">
        <label for="password" class="form-label">密码</label>
        <input 
          id="password"
          name="password"
          v-model="form.password" 
          type="password" 
          placeholder="请输入密码" 
          title="密码"
          class="input"
          aria-label="密码"
        />
      </view>
      
      <view class="form-item">
        <label for="confirmPassword" class="form-label">确认密码</label>
        <input 
          id="confirmPassword"
          name="confirmPassword"
          v-model="form.confirmPassword" 
          type="password" 
          placeholder="请确认密码" 
          title="确认密码"
          class="input"
          aria-label="确认密码"
        />
      </view>
      
      <!-- 注册页面只允许注册客户，接单员只能由管理员注册 -->
      <!-- 角色选择已移除，默认注册为客户 -->
      
      <button 
        class="register-btn" 
        :loading="loading"
        @click="handleRegister"
      >
        注册
      </button>
      
      <view class="login-link" @click="goToLogin">
        已有账号？立即登录
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import * as userApi from '@/api/user'
import { USER_ROLES } from '@/utils/constants'

const loading = ref(false)

const form = ref({
  username: '',
  phone: '',
  password: '',
  confirmPassword: '',
  role: USER_ROLES.CUSTOMER
})

// 注册页面只允许注册客户角色
// 接单员只能由一级或二级管理员在管理页面注册

const handleRegister = async () => {
  if (!form.value.username || !form.value.phone || !form.value.password) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }
  
  if (form.value.password !== form.value.confirmPassword) {
    uni.showToast({
      title: '两次密码不一致',
      icon: 'none'
    })
    return
  }
  
  if (form.value.password.length < 6) {
    uni.showToast({
      title: '密码长度至少6位',
      icon: 'none'
    })
    return
  }
  
  // 简单的手机号验证
  const phoneRegex = /^1[3-9]\d{9}$/
  if (!phoneRegex.test(form.value.phone)) {
    uni.showToast({
      title: '手机号格式不正确',
      icon: 'none'
    })
    return
  }
  
  loading.value = true
  try {
    // 注册页面只允许注册客户，接单员只能由管理员注册
    await userApi.register({
      username: form.value.username,
      phone: form.value.phone,
      password: form.value.password,
      role: USER_ROLES.CUSTOMER  // 固定为客户角色
    })
    
    uni.showToast({
      title: '注册成功',
      icon: 'success'
    })
    
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (err) {
    uni.showToast({
      title: err.message || '注册失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

const goToLogin = () => {
  uni.navigateBack()
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
}

.register-form {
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

.input {
  width: 100%;
  height: 88rpx;
  padding: 0 30rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
  box-sizing: border-box;
  background: #fff;
}

.input:focus {
  border-color: #667eea;
  outline: none;
}

.role-selector {
  display: flex;
  align-items: center;
  width: 100%;
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 10rpx;
  font-weight: 500;
}

.label {
  font-size: 28rpx;
  color: #333;
  margin-right: 20rpx;
  min-width: 120rpx;
}

.picker {
  flex: 1;
  height: 88rpx;
  line-height: 88rpx;
  padding: 0 30rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
  box-sizing: border-box;
  background: #fff;
  color: #333;
}

.register-btn {
  width: 100%;
  height: 88rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 10rpx;
  margin-top: 40rpx;
  font-size: 32rpx;
}

.login-link {
  text-align: center;
  margin-top: 40rpx;
  color: #667eea;
  font-size: 26rpx;
  cursor: pointer;
}

.login-link:active {
  opacity: 0.7;
}
</style>

