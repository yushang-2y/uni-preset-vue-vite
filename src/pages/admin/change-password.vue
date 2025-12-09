<template>
  <view class="change-password-container">
    <view class="form-section">
      <view class="form-item">
        <label for="oldPassword" class="label">当前密码</label>
        <input 
          id="oldPassword"
          name="oldPassword"
          v-model="form.oldPassword" 
          type="password" 
          password
          placeholder="请输入当前密码"
          class="input"
          aria-label="当前密码"
        />
      </view>
      
      <view class="form-item">
        <label for="newPassword" class="label">新密码</label>
        <input 
          id="newPassword"
          name="newPassword"
          v-model="form.newPassword" 
          type="password" 
          password
          placeholder="请输入新密码"
          class="input"
          aria-label="新密码"
        />
      </view>
      
      <view class="form-item">
        <label for="confirmPassword" class="label">确认新密码</label>
        <input 
          id="confirmPassword"
          name="confirmPassword"
          v-model="form.confirmPassword" 
          type="password" 
          password
          placeholder="请再次输入新密码"
          class="input"
          aria-label="确认新密码"
        />
      </view>
      
      <button 
        class="submit-btn" 
        :loading="loading"
        @click="handleSubmit"
      >
        确认修改
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useUserStore } from '@/store/user'
import * as userApi from '@/api/user'

const userStore = useUserStore()
const loading = ref(false)
const form = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const handleSubmit = async () => {
  if (!form.value.oldPassword || !form.value.newPassword || !form.value.confirmPassword) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }

  if (form.value.newPassword !== form.value.confirmPassword) {
    uni.showToast({
      title: '两次输入的密码不一致',
      icon: 'none'
    })
    return
  }

  if (form.value.newPassword.length < 6) {
    uni.showToast({
      title: '密码长度至少6位',
      icon: 'none'
    })
    return
  }

  loading.value = true
  try {
    await userApi.updateAdminPassword({
      oldPassword: form.value.oldPassword,
      newPassword: form.value.newPassword
    })
    
    uni.showToast({
      title: '修改成功',
      icon: 'success'
    })
    
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (err) {
    uni.showToast({
      title: err.message || '修改失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.change-password-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.form-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx;
}

.form-item {
  margin-bottom: 40rpx;
}

.label {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 20rpx;
}

.input {
  width: 100%;
  height: 88rpx;
  padding: 0 30rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.submit-btn {
  width: 100%;
  height: 88rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 10rpx;
  margin-top: 40rpx;
  font-size: 32rpx;
}
</style>

