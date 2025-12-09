<template>
  <view class="withdraw-container">
    <view class="balance-card">
      <text class="balance-label">收入余额</text>
      <text class="balance-amount">¥{{ incomeBalance }}</text>
      <text class="balance-tip">完成订单后收入会自动到账</text>
    </view>
    
    <view class="withdraw-section">
      <view class="section-title">提现金额</view>
      <view class="amount-input-wrapper">
        <text class="currency-symbol">¥</text>
        <input 
          v-model="withdrawAmount" 
          type="digit"
          placeholder="请输入提现金额"
          class="amount-input"
          @input="handleAmountInput"
        />
      </view>
      <view class="quick-amounts">
        <view 
          v-for="amount in quickAmounts" 
          :key="amount"
          class="quick-amount-btn"
          :class="{ active: withdrawAmount === amount.toString() }"
          @click="selectQuickAmount(amount)"
        >
          ¥{{ amount }}
        </view>
      </view>
    </view>

    <view class="bank-section">
      <view class="section-title">提现方式</view>
      <view class="payment-methods">
        <view 
          class="payment-method-item"
          :class="{ active: selectedMethod === 'wechat' }"
          @click="selectedMethod = 'wechat'"
        >
          <text class="method-icon">💳</text>
          <text class="method-name">微信</text>
        </view>
        <view 
          class="payment-method-item"
          :class="{ active: selectedMethod === 'alipay' }"
          @click="selectedMethod = 'alipay'"
        >
          <text class="method-icon">💰</text>
          <text class="method-name">支付宝</text>
        </view>
      </view>
      
      <view class="account-input">
        <input 
          v-model="accountNumber" 
          :placeholder="selectedMethod === 'wechat' ? '请输入微信账号' : '请输入支付宝账号'"
          class="input"
        />
      </view>
    </view>

    <view class="tip-section">
      <text class="tip-text">💡 提示：</text>
      <text class="tip-content">提现申请提交后，将在1-3个工作日内到账</text>
    </view>

    <button 
      class="submit-btn" 
      :disabled="!canWithdraw || loading"
      :loading="loading"
      @click="handleWithdraw"
    >
      确认提现
    </button>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import * as financeApi from '@/api/finance'

const userStore = useUserStore()

const incomeBalance = ref(0)
const withdrawAmount = ref('')
const selectedMethod = ref('wechat')
const accountNumber = ref('')
const loading = ref(false)

const quickAmounts = [100, 200, 500, 1000]

const canWithdraw = computed(() => {
  const amount = parseFloat(withdrawAmount.value)
  return amount > 0 && 
         amount <= incomeBalance.value && 
         accountNumber.value.trim() !== '' &&
         selectedMethod.value
})

onMounted(async () => {
  await loadIncomeBalance()
})

const loadIncomeBalance = async () => {
  try {
    const res = await financeApi.getOrderTakerIncomeBalance()
    incomeBalance.value = res.data.balance || res.data.incomeBalance || 0
    userStore.setIncomeBalance(incomeBalance.value)
  } catch (err) {
    console.error('加载收入余额失败:', err)
    // 使用 store 中的值作为降级方案
    incomeBalance.value = userStore.incomeBalance || 0
  }
}

const selectQuickAmount = (amount) => {
  if (amount <= incomeBalance.value) {
    withdrawAmount.value = amount.toString()
  } else {
    uni.showToast({
      title: '金额不能超过余额',
      icon: 'none'
    })
  }
}

const handleAmountInput = (e) => {
  const value = e.detail.value
  const amount = parseFloat(value)
  if (amount > incomeBalance.value) {
    uni.showToast({
      title: '金额不能超过余额',
      icon: 'none'
    })
    withdrawAmount.value = incomeBalance.value.toString()
  }
}

const handleWithdraw = async () => {
  const amount = parseFloat(withdrawAmount.value)
  
  if (amount <= 0) {
    uni.showToast({
      title: '请输入有效的提现金额',
      icon: 'none'
    })
    return
  }

  if (amount > incomeBalance.value) {
    uni.showToast({
      title: '提现金额不能超过余额',
      icon: 'none'
    })
    return
  }

  if (!accountNumber.value.trim()) {
    uni.showToast({
      title: `请输入${selectedMethod.value === 'wechat' ? '微信' : '支付宝'}账号`,
      icon: 'none'
    })
    return
  }

  uni.showModal({
    title: '确认提现',
    content: `确定要提现 ¥${amount} 到${selectedMethod.value === 'wechat' ? '微信' : '支付宝'}账号 ${accountNumber.value} 吗？`,
    success: async (res) => {
      if (res.confirm) {
        loading.value = true
        try {
          await financeApi.withdrawIncome({
            amount,
            method: selectedMethod.value,
            account: accountNumber.value.trim()
          })
          
          uni.showToast({
            title: '提现申请已提交',
            icon: 'success'
          })
          
          // 更新余额
          incomeBalance.value -= amount
          userStore.updateIncomeBalance(-amount)
          
          // 清空表单
          withdrawAmount.value = ''
          accountNumber.value = ''
          
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        } catch (err) {
          uni.showToast({
            title: err.message || '提现失败',
            icon: 'none'
          })
        } finally {
          loading.value = false
        }
      }
    }
  })
}
</script>

<style scoped>
.withdraw-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.balance-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  text-align: center;
  color: #fff;
}

.balance-label {
  display: block;
  font-size: 28rpx;
  opacity: 0.9;
  margin-bottom: 20rpx;
}

.balance-amount {
  display: block;
  font-size: 56rpx;
  font-weight: bold;
  margin-bottom: 15rpx;
}

.balance-tip {
  display: block;
  font-size: 24rpx;
  opacity: 0.8;
}

.withdraw-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
}

.amount-input-wrapper {
  display: flex;
  align-items: center;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  padding: 0 20rpx;
  margin-bottom: 20rpx;
}

.currency-symbol {
  font-size: 36rpx;
  color: #333;
  font-weight: bold;
  margin-right: 10rpx;
}

.amount-input {
  flex: 1;
  height: 80rpx;
  font-size: 36rpx;
  color: #333;
}

.quick-amounts {
  display: flex;
  gap: 20rpx;
}

.quick-amount-btn {
  flex: 1;
  padding: 20rpx;
  background: #f5f5f5;
  border-radius: 10rpx;
  text-align: center;
  font-size: 28rpx;
  color: #666;
}

.quick-amount-btn.active {
  background: #667eea;
  color: #fff;
}

.bank-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.payment-methods {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.payment-method-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
}

.payment-method-item.active {
  border-color: #667eea;
  background: #f0f4ff;
}

.method-icon {
  font-size: 48rpx;
  margin-bottom: 10rpx;
}

.method-name {
  font-size: 28rpx;
  color: #333;
}

.account-input {
  margin-top: 20rpx;
}

.input {
  width: 100%;
  height: 80rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.tip-section {
  background: #fff3cd;
  border-radius: 10rpx;
  padding: 20rpx;
  margin-bottom: 30rpx;
  display: flex;
  gap: 10rpx;
}

.tip-text {
  font-size: 28rpx;
  color: #856404;
  font-weight: bold;
}

.tip-content {
  font-size: 24rpx;
  color: #856404;
  flex: 1;
  line-height: 1.6;
}

.submit-btn {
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

.submit-btn[disabled] {
  background: #ccc;
  color: #999;
}
</style>

