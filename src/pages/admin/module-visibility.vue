<template>
  <view class="visibility-container">
    <view class="header">
      <text class="title">首页板块显示设置</text>
    </view>

    <view class="tip">
      <text>仅一级管理员可修改，设置会保存在本地，用于控制首页与公示板块、充值入口的显示。</text>
    </view>

    <view class="card">
      <view class="card-title">首页业务板块</view>
      <view class="switch-item">
        <text class="label">暗区突围板块（商品展示）</text>
        <switch :checked="uiStore.darkzoneVisible" @change="onSwitch('darkzoneVisible', $event)" />
      </view>
      <view class="switch-item">
        <text class="label">三角洲板块（完整首页）</text>
        <switch :checked="uiStore.deltaVisible" @change="onSwitch('deltaVisible', $event)" />
      </view>
    </view>

    <view class="card">
      <view class="card-title">公示板块</view>
      <view class="switch-item">
        <text class="label">客户消费 / 接单员收入排名</text>
        <switch :checked="uiStore.publicBoardVisible" @change="onSwitch('publicBoardVisible', $event)" />
      </view>
    </view>

    <view class="card">
      <view class="card-title">充值板块</view>
      <view class="switch-item">
        <text class="label">充值入口</text>
        <switch :checked="uiStore.rechargeVisible" @change="onSwitch('rechargeVisible', $event)" />
      </view>
      <view class="hint">
        <text>说明：底部 TabBar 图标是固定的，当隐藏充值时，将在充值页面显示“已被隐藏”的提示。</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { useUiStore } from '@/store/ui'

const userStore = useUserStore()
const uiStore = useUiStore()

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

  uiStore.restoreFromStorage()
})

const onSwitch = (key, event) => {
  const checked = event.detail.value
  uiStore.setVisibility(key, checked)
  uni.showToast({
    title: '已更新',
    icon: 'success',
    duration: 800
  })
}
</script>

<style scoped>
.visibility-container {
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
  margin-bottom: 20rpx;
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

.switch-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 2rpx solid #f5f5f5;
}

.switch-item:last-child {
  border-bottom: none;
}

.label {
  font-size: 28rpx;
  color: #333;
  flex: 1;
  margin-right: 20rpx;
}

.hint {
  margin-top: 20rpx;
  font-size: 22rpx;
  color: #999;
}
</style>


