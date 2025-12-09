<template>
    <view class="recharge-container">
    <view class="balance-card">
        <text class="balance-label">棠币余额</text>
      <text class="balance-amount">{{ starCoins }}</text>
      <text class="balance-tip">充值比例：1元 = 1棠币</text>
    </view>
    
    <view class="amount-section">
      <view class="section-title">选择充值金额</view>
      <view class="amount-list">
        <view 
          v-for="amount in presetAmounts" 
          :key="amount"
          class="amount-item"
          :class="{ active: selectedAmount === amount }"
          @click="selectedAmount = amount"
        >
          {{ amount }}元
        </view>
      </view>
      
      <view class="custom-amount">
        <label for="customAmount" class="label">自定义金额</label>
        <input 
          id="customAmount"
          name="customAmount"
          v-model="customAmount" 
          type="digit" 
          placeholder="请输入金额" 
          title="自定义充值金额"
          class="input"
          @input="handleCustomAmountInput"
          aria-label="自定义充值金额"
        />
      </view>
    </view>
    
    <view class="payment-section">
      <view class="section-title">选择支付方式</view>
      <view class="payment-list">
        <view 
          v-for="method in paymentMethods" 
          :key="method.value"
          class="payment-item"
          :class="{ active: selectedPayment === method.value }"
          @click="selectedPayment = method.value"
        >
          <text class="payment-icon">{{ method.icon }}</text>
          <text class="payment-name">{{ method.name }}</text>
        </view>
      </view>
    </view>
    
    <button 
      class="recharge-btn" 
      :loading="loading"
      @click="handleRecharge"
    >
      立即充值
    </button>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { usePayment } from '@/composables/usePayment'
import { useUserStore } from '@/store/user'
import { useUiStore } from '@/store/ui'
import { PAYMENT_METHODS } from '@/utils/constants'

const { recharge, loading } = usePayment()
const userStore = useUserStore()
const uiStore = useUiStore()

const presetAmounts = [50, 100, 200, 500, 1000]
const selectedAmount = ref(100)
const customAmount = ref('')
const selectedPayment = ref(PAYMENT_METHODS.WECHAT)

const starCoins = computed(() => userStore.starCoins)

const paymentMethods = [
  { value: PAYMENT_METHODS.WECHAT, name: '微信支付', icon: '💳' },
  { value: PAYMENT_METHODS.ALIPAY, name: '支付宝', icon: '💰' }
]

// 页面加载时检查充值功能是否关闭
onMounted(() => {
  uiStore.restoreFromStorage()
  
  // 如果充值功能已关闭，显示提示弹窗
  if (!uiStore.rechargeVisible) {
    uni.showModal({
      title: '提示',
      content: '充值功能暂时关闭',
      showCancel: false,
      confirmText: '知道了',
      success: () => {
        // 可以返回上一页
        // uni.navigateBack()
      }
    })
  }
})

const handleCustomAmountInput = () => {
  if (customAmount.value) {
    selectedAmount.value = null
  }
}

const handleRecharge = async () => {
  // 检查充值功能是否已关闭
  if (!uiStore.rechargeVisible) {
    uni.showModal({
      title: '提示',
      content: '充值功能暂时关闭',
      showCancel: false,
      confirmText: '知道了'
    })
    return
  }
  
  const amount = customAmount.value ? parseFloat(customAmount.value) : selectedAmount.value
  
  if (!amount || amount <= 0) {
    uni.showToast({
      title: '请输入有效金额',
      icon: 'none'
    })
    return
  }
  
  if (amount < 1) {
    uni.showToast({
      title: '最低充值金额为1元',
      icon: 'none'
    })
    return
  }
  
  try {
    await recharge(amount, selectedPayment.value)
    uni.showToast({
      title: '充值成功',
      icon: 'success'
    })
    
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (err) {
    uni.showToast({
      title: err.message || '充值失败',
      icon: 'none'
    })
  }
}
</script>

<style scoped>
.recharge-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.balance-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  color: #fff;
}

.balance-label {
  display: block;
  font-size: 26rpx;
  opacity: 0.9;
  margin-bottom: 20rpx;
}

.balance-amount {
  display: block;
  font-size: 60rpx;
  font-weight: bold;
}

.balance-tip {
  display: block;
  font-size: 24rpx;
  opacity: 0.8;
  margin-top: 20rpx;
}

.amount-section,
.payment-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 30rpx;
}

.amount-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.amount-item {
  flex: 1;
  min-width: 140rpx;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.amount-item.active {
  border-color: #667eea;
  background: #667eea;
  color: #fff;
}

.custom-amount {
  margin-top: 30rpx;
}

.label {
  display: block;
  font-size: 26rpx;
  color: #666;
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

.payment-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.payment-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
}

.payment-item.active {
  border-color: #667eea;
  background: #f0f4ff;
}

.payment-icon {
  font-size: 40rpx;
  margin-right: 20rpx;
}

.payment-name {
  font-size: 28rpx;
}

.recharge-btn {
  width: 100%;
  height: 88rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 10rpx;
  font-size: 32rpx;
  margin-top: 30rpx;
}
</style>

