<template>
  <view class="config-container">
    <view class="header">
      <text class="title">客服信息配置</text>
    </view>

    <view class="tip">
      <text>仅一级管理员可修改。配置的客服信息将在用户下单后显示。</text>
    </view>

    <view class="card">
      <view class="card-title">客服微信</view>
      <input 
        v-model="form.wechat" 
        placeholder="请输入客服微信号" 
        class="input"
        maxlength="50"
      />
      <view class="hint">
        <text>用户下单后显示的客服微信号</text>
      </view>
    </view>

    <view class="card">
      <view class="card-title">客服微信二维码</view>
      
      <view v-if="form.qrcode" class="qrcode-preview">
        <image 
          :src="form.qrcode" 
          mode="aspectFit" 
          class="qrcode-image"
        />
        <view class="qrcode-actions">
          <button class="delete-btn" @click="removeQRCode">删除二维码</button>
        </view>
      </view>

      <view v-else class="upload-section">
        <button class="upload-btn" @click="chooseImage">
          选择二维码图片
        </button>
        <view class="hint">
          <text>支持 JPG、PNG 格式，建议尺寸 400x400 像素</text>
        </view>
      </view>
    </view>

    <view class="actions">
      <button class="save-btn" @click="handleSave" :loading="saving">
        保存配置
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { useUiStore } from '@/store/ui'
import * as userApi from '@/api/user'
import apiConfig from '@/config/api'

const userStore = useUserStore()
const uiStore = useUiStore()

const form = ref({
  wechat: '',
  qrcode: ''
})
const saving = ref(false)

onMounted(() => {
  // 权限检查：仅一级管理员
  if (!userStore.isPrimaryAdmin) {
    uni.showToast({
      title: '仅一级管理员可访问',
      icon: 'none'
    })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
    return
  }

  // 加载现有配置
  uiStore.restoreFromStorage()
  form.value = {
    wechat: uiStore.customerService.wechat || '',
    qrcode: uiStore.customerService.qrcode || ''
  }
})

const chooseImage = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      const tempFilePath = res.tempFilePaths[0]
      
      // 上传图片到服务器
      uploadQRCode(tempFilePath)
    },
    fail: (err) => {
      console.error('选择图片失败:', err)
      uni.showToast({
        title: '选择图片失败',
        icon: 'none'
      })
    }
  })
}

const uploadQRCode = async (filePath) => {
  uni.showLoading({
    title: '上传中...'
  })

  try {
    // 方案1：如果后端有上传接口，使用后端接口
    // const res = await userApi.uploadCustomerServiceQRCode(filePath)
    // form.value.qrcode = res.data.url

    // 方案2：暂时使用本地临时路径（需要后端支持）
    // 实际项目中应该上传到服务器并返回URL
    // 这里先用临时路径，后续需要替换为服务器返回的URL
    form.value.qrcode = filePath

    uni.hideLoading()
    uni.showToast({
      title: '上传成功',
      icon: 'success'
    })
  } catch (err) {
    uni.hideLoading()
    console.error('上传失败:', err)
    uni.showToast({
      title: err.message || '上传失败',
      icon: 'none'
    })
  }
}

const removeQRCode = () => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除二维码吗？',
    success: (res) => {
      if (res.confirm) {
        form.value.qrcode = ''
      }
    }
  })
}

const handleSave = async () => {
  if (!form.value.wechat.trim()) {
    uni.showToast({
      title: '请输入客服微信号',
      icon: 'none'
    })
    return
  }

  saving.value = true

  try {
    // 方案1：如果有后端API，调用后端保存
    // await userApi.updateCustomerServiceConfig({
    //   wechat: form.value.wechat,
    //   qrcode: form.value.qrcode
    // })

    // 方案2：暂时保存到本地（后续需要改为后端存储）
    uiStore.setCustomerService(form.value.wechat, form.value.qrcode)

    uni.showToast({
      title: '保存成功',
      icon: 'success'
    })

    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (err) {
    console.error('保存失败:', err)
    uni.showToast({
      title: err.message || '保存失败',
      icon: 'none'
    })
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.config-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.header {
  margin-bottom: 20rpx;
}

.title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.tip {
  font-size: 24rpx;
  color: #666;
  margin-bottom: 30rpx;
  line-height: 1.6;
}

.card {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.card-title {
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
  color: #333;
}

.input {
  width: 100%;
  height: 80rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
  margin-bottom: 10rpx;
}

.hint {
  font-size: 22rpx;
  color: #999;
  line-height: 1.6;
}

.qrcode-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qrcode-image {
  width: 400rpx;
  height: 400rpx;
  border-radius: 10rpx;
  margin-bottom: 20rpx;
  border: 2rpx solid #e0e0e0;
}

.qrcode-actions {
  width: 100%;
  display: flex;
  justify-content: center;
}

.delete-btn {
  width: 200rpx;
  height: 60rpx;
  background: #ff5722;
  color: #fff;
  border-radius: 10rpx;
  font-size: 24rpx;
  line-height: 60rpx;
  text-align: center;
  border: none;
}

.upload-section {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.upload-btn {
  width: 100%;
  height: 80rpx;
  background: #f5f5f5;
  color: #333;
  border-radius: 10rpx;
  font-size: 28rpx;
  line-height: 80rpx;
  text-align: center;
  border: 2rpx dashed #ccc;
  margin-bottom: 10rpx;
}

.actions {
  margin-top: 40rpx;
}

.save-btn {
  width: 100%;
  height: 88rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 10rpx;
  font-size: 32rpx;
  line-height: 88rpx;
  text-align: center;
  border: none;
}
</style>

