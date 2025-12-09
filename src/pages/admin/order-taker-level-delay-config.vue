<template>
  <view class="config-container">
    <view class="header">
      <text class="title">接单员等级时间差配置</text>
    </view>

    <view class="tip">
      <text>设置不同等级接单员看到订单的时间差。订单创建后，不同等级的接单员会在不同时间看到该订单。</text>
    </view>

    <view class="card">
      <view class="card-title">时间差设置（单位：分钟）</view>
      
      <view class="delay-item">
        <view class="delay-header">
          <text class="level-badge level-gold">🥇 金牌</text>
          <text class="delay-desc">立即看到订单（推荐：0分钟）</text>
        </view>
        <view class="delay-input-wrapper">
          <input 
            v-model="form.gold" 
            type="number"
            placeholder="0"
            class="delay-input"
          />
          <text class="unit">分钟</text>
        </view>
      </view>

      <view class="delay-item">
        <view class="delay-header">
          <text class="level-badge level-silver">🥈 银牌</text>
          <text class="delay-desc">订单创建后延迟显示（推荐：5分钟）</text>
        </view>
        <view class="delay-input-wrapper">
          <input 
            v-model="form.silver" 
            type="number"
            placeholder="5"
            class="delay-input"
          />
          <text class="unit">分钟</text>
        </view>
      </view>

      <view class="delay-item">
        <view class="delay-header">
          <text class="level-badge level-bronze">🥉 铜牌</text>
          <text class="delay-desc">订单创建后延迟显示（推荐：10分钟）</text>
        </view>
        <view class="delay-input-wrapper">
          <input 
            v-model="form.bronze" 
            type="number"
            placeholder="10"
            class="delay-input"
          />
          <text class="unit">分钟</text>
        </view>
      </view>

      <view class="hint">
        <text>💡 说明：时间差越大，低等级接单员看到订单的时间越晚。金牌接单员通常设置为0分钟（立即看到）。</text>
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

const userStore = useUserStore()
const uiStore = useUiStore()

const form = ref({
  gold: 0,
  silver: 5,
  bronze: 10
})
const saving = ref(false)

onMounted(() => {
  // 权限检查：仅一级管理员和二级管理员
  if (!userStore.isPrimaryAdmin && !userStore.isSecondaryAdmin) {
    uni.showToast({
      title: '仅管理员可访问',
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
    gold: uiStore.orderTakerLevelDelay.gold || 0,
    silver: uiStore.orderTakerLevelDelay.silver || 5,
    bronze: uiStore.orderTakerLevelDelay.bronze || 10
  }
})

const handleSave = async () => {
  // 验证输入
  const gold = parseInt(form.value.gold) || 0
  const silver = parseInt(form.value.silver) || 0
  const bronze = parseInt(form.value.bronze) || 0

  if (gold < 0 || silver < 0 || bronze < 0) {
    uni.showToast({
      title: '时间差不能为负数',
      icon: 'none'
    })
    return
  }

  saving.value = true

  try {
    // 方案1：如果有后端API，调用后端保存
    // await userApi.updateOrderTakerLevelDelayConfig({
    //   gold,
    //   silver,
    //   bronze
    // })

    // 方案2：暂时保存到本地（后续需要改为后端存储）
    uiStore.setOrderTakerLevelDelay(gold, silver, bronze)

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
  margin-bottom: 30rpx;
}

.card-title {
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 30rpx;
  color: #333;
}

.delay-item {
  margin-bottom: 30rpx;
  padding-bottom: 30rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.delay-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.delay-header {
  display: flex;
  align-items: center;
  gap: 15rpx;
  margin-bottom: 20rpx;
}

.level-badge {
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
  font-weight: bold;
}

.level-badge.level-gold {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  color: #856404;
}

.level-badge.level-silver {
  background: linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%);
  color: #495057;
}

.level-badge.level-bronze {
  background: linear-gradient(135deg, #cd7f32 0%, #e9a76c 100%);
  color: #fff;
}

.delay-desc {
  font-size: 24rpx;
  color: #666;
  flex: 1;
}

.delay-input-wrapper {
  display: flex;
  align-items: center;
  gap: 15rpx;
}

.delay-input {
  flex: 1;
  height: 80rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 32rpx;
  text-align: center;
}

.unit {
  font-size: 28rpx;
  color: #666;
  min-width: 60rpx;
}

.hint {
  margin-top: 30rpx;
  padding: 20rpx;
  background: #fff3cd;
  border-radius: 10rpx;
  font-size: 24rpx;
  color: #856404;
  line-height: 1.6;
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

