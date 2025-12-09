<template>
  <view v-if="visible" class="modal-overlay" @click="handleOverlayClick">
    <view class="modal-content" @click.stop>
      <view class="modal-header">
        <text class="modal-title">添加客服微信</text>
        <view class="close-btn" @click="handleClose">
          <text class="close-icon">×</text>
        </view>
      </view>

      <view class="modal-body">
        <view class="wechat-info">
          <text class="wechat-label">客服微信号：</text>
          <text class="wechat-value">{{ wechat }}</text>
          <button class="copy-btn" @click="copyWechat">复制</button>
        </view>

        <view v-if="qrcode" class="qrcode-section">
          <text class="qrcode-label">扫码添加客服</text>
          <view class="qrcode-wrapper">
            <image 
              :src="qrcode" 
              mode="aspectFit" 
              class="qrcode-image"
            />
          </view>
          <view class="qrcode-tip">
            <text>长按二维码保存到相册</text>
          </view>
        </view>

        <view v-else class="no-qrcode">
          <text>暂无二维码</text>
        </view>
      </view>

      <view class="modal-footer">
        <button class="confirm-btn" @click="handleClose">知道了</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  wechat: {
    type: String,
    default: ''
  },
  qrcode: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['close'])

const handleClose = () => {
  emit('close')
}

const handleOverlayClick = () => {
  // 点击遮罩层不关闭弹窗，需要点击按钮关闭
  // handleClose()
}

const copyWechat = () => {
  if (!props.wechat) {
    uni.showToast({
      title: '微信号为空',
      icon: 'none'
    })
    return
  }

  uni.setClipboardData({
    data: props.wechat,
    success: () => {
      uni.showToast({
        title: '已复制到剪贴板',
        icon: 'success'
      })
    },
    fail: () => {
      uni.showToast({
        title: '复制失败',
        icon: 'none'
      })
    }
  })
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-content {
  width: 600rpx;
  max-width: 90%;
  background: #fff;
  border-radius: 20rpx;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.modal-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.close-btn {
  width: 50rpx;
  height: 50rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-icon {
  font-size: 50rpx;
  color: #999;
  line-height: 1;
}

.modal-body {
  padding: 30rpx;
}

.wechat-info {
  display: flex;
  align-items: center;
  margin-bottom: 30rpx;
  padding: 20rpx;
  background: #f5f5f5;
  border-radius: 10rpx;
}

.wechat-label {
  font-size: 28rpx;
  color: #666;
  margin-right: 10rpx;
}

.wechat-value {
  flex: 1;
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
}

.copy-btn {
  padding: 10rpx 20rpx;
  background: #667eea;
  color: #fff;
  border-radius: 8rpx;
  font-size: 24rpx;
  border: none;
  margin-left: 20rpx;
}

.qrcode-section {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qrcode-label {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 20rpx;
}

.qrcode-wrapper {
  width: 400rpx;
  height: 400rpx;
  background: #fff;
  border: 2rpx solid #f5f5f5;
  border-radius: 10rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
}

.qrcode-image {
  width: 100%;
  height: 100%;
  border-radius: 8rpx;
}

.qrcode-tip {
  font-size: 24rpx;
  color: #999;
}

.no-qrcode {
  padding: 40rpx;
  text-align: center;
  color: #999;
  font-size: 28rpx;
}

.modal-footer {
  padding: 20rpx 30rpx 30rpx;
  border-top: 2rpx solid #f5f5f5;
}

.confirm-btn {
  width: 100%;
  height: 80rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 10rpx;
  font-size: 28rpx;
  line-height: 80rpx;
  text-align: center;
  border: none;
}
</style>

