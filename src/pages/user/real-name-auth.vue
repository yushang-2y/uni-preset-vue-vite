<template>
  <view class="auth-container">
    <view class="auth-form">
      <view class="title">实名认证</view>
      
      <view class="form-item">
        <label for="realName" class="label">真实姓名</label>
        <input 
          id="realName"
          name="realName"
          v-model="form.realName" 
          placeholder="请输入真实姓名" 
          title="真实姓名"
          class="input"
          aria-label="真实姓名"
        />
      </view>
      
      <view class="form-item">
        <label for="idCard" class="label">身份证号</label>
        <input 
          id="idCard"
          name="idCard"
          v-model="form.idCard" 
          placeholder="请输入身份证号" 
          title="身份证号"
          class="input"
          maxlength="18"
          aria-label="身份证号"
        />
      </view>
      
      <view class="form-item">
        <text class="label">身份证正面</text>
        <view class="upload-area" @click="uploadIdCard('front')">
          <image 
            v-if="form.idCardFront" 
            :src="form.idCardFront" 
            alt="身份证正面"
            class="uploaded-image"
            mode="aspectFit"
          />
          <view v-else class="upload-placeholder">
            <text class="upload-icon">+</text>
            <text class="upload-text">点击上传</text>
          </view>
        </view>
      </view>
      
      <view class="form-item">
        <text class="label">身份证反面</text>
        <view class="upload-area" @click="uploadIdCard('back')">
          <image 
            v-if="form.idCardBack" 
            :src="form.idCardBack" 
            alt="身份证反面"
            class="uploaded-image"
            mode="aspectFit"
          />
          <view v-else class="upload-placeholder">
            <text class="upload-icon">+</text>
            <text class="upload-text">点击上传</text>
          </view>
        </view>
      </view>
      
      <view class="status-info" v-if="authStatus">
        <text class="status-text">认证状态：{{ getStatusText(authStatus.status) }}</text>
      </view>
      
      <button 
        class="submit-btn" 
        :loading="loading"
        :disabled="authStatus?.status === 'verified' || authStatus?.status === 'pending'"
        @click="handleSubmit"
      >
        {{ authStatus?.status === 'pending' ? '审核中' : '提交认证' }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useUserStore } from '@/store/user'
import * as userApi from '@/api/user'
import { AUTH_STATUS } from '@/utils/constants'

const { submitRealNameAuth, loading, fetchRealNameAuthStatus } = useAuth()
const userStore = useUserStore()

const form = ref({
  realName: '',
  idCard: '',
  idCardFront: '',
  idCardBack: ''
})

const authStatus = ref(null)

onMounted(async () => {
  await loadAuthStatus()
})

const loadAuthStatus = async () => {
  try {
    const res = await fetchRealNameAuthStatus()
    authStatus.value = res.data
    if (res.data.status === AUTH_STATUS.VERIFIED || res.data.status === AUTH_STATUS.PENDING) {
      form.value = {
        realName: res.data.realName || '',
        idCard: res.data.idCard || '',
        idCardFront: res.data.idCardFront || '',
        idCardBack: res.data.idCardBack || ''
      }
    }
  } catch (err) {
    console.error('加载认证状态失败:', err)
  }
}

const uploadIdCard = (type) => {
  uni.chooseImage({
    count: 1,
    success: async (res) => {
      const tempFilePath = res.tempFilePaths[0]
      
      try {
        uni.showLoading({ title: '上传中...' })
        const uploadRes = await userApi.uploadIdCard(tempFilePath, type)
        
        if (type === 'front') {
          form.value.idCardFront = uploadRes.data.url
        } else {
          form.value.idCardBack = uploadRes.data.url
        }
        
        uni.hideLoading()
        uni.showToast({
          title: '上传成功',
          icon: 'success'
        })
      } catch (err) {
        uni.hideLoading()
        uni.showToast({
          title: err.message || '上传失败',
          icon: 'none'
        })
      }
    }
  })
}

const getStatusText = (status) => {
  const statusMap = {
    [AUTH_STATUS.UNVERIFIED]: '未认证',
    [AUTH_STATUS.PENDING]: '审核中',
    [AUTH_STATUS.VERIFIED]: '已认证',
    [AUTH_STATUS.REJECTED]: '已拒绝'
  }
  return statusMap[status] || '未知'
}

const handleSubmit = async () => {
  if (!form.value.realName || !form.value.idCard) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }
  
  if (!form.value.idCardFront || !form.value.idCardBack) {
    uni.showToast({
      title: '请上传身份证照片',
      icon: 'none'
    })
    return
  }
  
  // 简单的身份证号验证
  const idCardRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
  if (!idCardRegex.test(form.value.idCard)) {
    uni.showToast({
      title: '身份证号格式不正确',
      icon: 'none'
    })
    return
  }
  
  try {
    await submitRealNameAuth(form.value)
    uni.showToast({
      title: '提交成功，等待审核',
      icon: 'success'
    })
    await loadAuthStatus()
  } catch (err) {
    uni.showToast({
      title: err.message || '提交失败',
      icon: 'none'
    })
  }
}
</script>

<style scoped>
.auth-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.auth-form {
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx;
}

.title {
  font-size: 40rpx;
  font-weight: bold;
  margin-bottom: 40rpx;
  text-align: center;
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
  height: 80rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.upload-area {
  width: 100%;
  height: 300rpx;
  border: 2rpx dashed #e0e0e0;
  border-radius: 10rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.uploaded-image {
  width: 100%;
  height: 100%;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #999;
}

.upload-icon {
  font-size: 60rpx;
  margin-bottom: 10rpx;
}

.upload-text {
  font-size: 24rpx;
}

.status-info {
  margin-bottom: 30rpx;
  padding: 20rpx;
  background: #f0f0f0;
  border-radius: 10rpx;
}

.status-text {
  font-size: 26rpx;
  color: #666;
}

.submit-btn {
  width: 100%;
  height: 88rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 10rpx;
  font-size: 32rpx;
}
</style>

