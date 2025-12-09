<template>
  <view class="order-create-container">
    <CustomerServiceModal 
      :visible="showCustomerServiceModal"
      :wechat="customerServiceWechat"
      :qrcode="customerServiceQRCode"
      @close="handleCloseCustomerServiceModal"
    />
    <view class="coach-info-card">
      <image 
        v-if="coachInfo.avatar"
        :src="coachInfo.avatar" 
        :alt="coachInfo.name || '教练头像'"
        class="coach-avatar"
        mode="aspectFill"
      />
      <view v-else class="coach-avatar-placeholder">
        <text class="placeholder-text">{{ coachInfo.name?.charAt(0) || '教' }}</text>
      </view>
      <view class="coach-details">
        <text class="coach-name">{{ coachInfo.name }}</text>
        <text class="coach-title">{{ coachInfo.title }}</text>
        <text class="coach-price">¥{{ coachInfo.price }}/小时</text>
      </view>
    </view>
    
    <view class="order-form">
      <view class="form-item">
        <label for="duration" class="label">服务时长（小时）</label>
        <input 
          id="duration"
          name="duration"
          v-model="form.duration" 
          type="number" 
          placeholder="请输入服务时长" 
          title="服务时长（小时）"
          class="input"
          aria-label="服务时长"
        />
      </view>
      
      <view class="form-item">
        <label for="serviceType" class="label">服务类型</label>
        <picker 
          id="serviceType"
          name="serviceType"
          :value="serviceTypeIndex" 
          :range="serviceTypes" 
          range-key="name"
          @change="onServiceTypeChange"
          aria-label="服务类型"
        >
          <view class="picker-view">
            {{ form.serviceType || '请选择服务类型' }}
          </view>
        </picker>
      </view>
      
      <view class="form-item">
        <label for="requirements" class="label">需求说明</label>
        <textarea 
          id="requirements"
          name="requirements"
          v-model="form.requirements" 
          placeholder="请输入需求说明（选填）" 
          class="textarea"
          maxlength="200"
          aria-label="需求说明"
        />
      </view>
      
      <view class="price-summary">
        <view class="price-item">
          <text class="price-label">单价</text>
          <text class="price-value">¥{{ coachInfo.price }}/小时</text>
        </view>
        <view class="price-item">
          <text class="price-label">时长</text>
          <text class="price-value">{{ form.duration || 0 }}小时</text>
        </view>
        <view class="price-item total">
          <text class="price-label">总计</text>
          <text class="price-value">¥{{ totalPrice }}</text>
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
            <text v-if="method.value === 'star_coins'" class="payment-balance">
              余额：{{ starCoins }}
            </text>
          </view>
        </view>
      </view>
      
      <button 
        class="submit-btn" 
        :loading="loading"
        @click="handleSubmit"
      >
        立即下单
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { usePayment } from '@/composables/usePayment'
import { useUserStore } from '@/store/user'
import { useGameStore } from '@/store/game'
import { useUiStore } from '@/store/ui'
import * as gameApi from '@/api/game'
import { PAYMENT_METHODS } from '@/utils/constants'
import CustomerServiceModal from '@/components/CustomerServiceModal.vue'

const { purchase, loading } = usePayment()
const userStore = useUserStore()
const gameStore = useGameStore()
const uiStore = useUiStore()

const coachId = ref('')
const gameId = ref('')
const coachInfo = ref({})
const form = ref({
  duration: '1',
  serviceType: '陪练',
  requirements: ''
})
const selectedPayment = ref(PAYMENT_METHODS.STAR_COINS)
const serviceTypeIndex = ref(0)

// 客服弹窗相关
const showCustomerServiceModal = ref(false)
const customerServiceWechat = computed(() => uiStore.customerService.wechat || '')
const customerServiceQRCode = computed(() => uiStore.customerService.qrcode || '')

const serviceTypes = [
  { name: '陪练', value: '陪练' },
  { name: '上分', value: '上分' },
  { name: '训练', value: '训练' }
]

const onServiceTypeChange = (e) => {
  serviceTypeIndex.value = e.detail.value
  form.value.serviceType = serviceTypes[e.detail.value].value
}

const starCoins = computed(() => userStore.starCoins)

const totalPrice = computed(() => {
  const duration = parseFloat(form.value.duration) || 0
  const price = coachInfo.value.price || 0
  return (duration * price).toFixed(2)
})

const paymentMethods = [
  { value: PAYMENT_METHODS.STAR_COINS, name: '棠币支付', icon: '⭐' },
  { value: PAYMENT_METHODS.WECHAT, name: '微信支付', icon: '💳' },
  { value: PAYMENT_METHODS.ALIPAY, name: '支付宝', icon: '💰' }
]

onLoad(async (options) => {
  coachId.value = options.coachId || ''
  gameId.value = options.gameId || ''
  await loadCoachInfo()
  // 加载客服信息配置
  uiStore.restoreFromStorage()
})

onMounted(() => {
  // 确保加载客服配置
  uiStore.restoreFromStorage()
})

const loadCoachInfo = async () => {
  try {
    const res = await gameApi.getCoachDetail(coachId.value)
    coachInfo.value = res.data
  } catch (err) {
    console.error('加载教练信息失败:', err)
    // 使用模拟数据
    coachInfo.value = {
      id: coachId.value,
      name: '张教练',
      title: '职业选手',
      avatar: '',
      price: 50
    }
  }
}

const handleSubmit = async () => {
  const duration = parseFloat(form.value.duration)
  
  if (!duration || duration <= 0) {
    uni.showToast({
      title: '请输入有效时长',
      icon: 'none'
    })
    return
  }
  
  const amount = parseFloat(totalPrice.value)
  
  if (selectedPayment.value === PAYMENT_METHODS.STAR_COINS && starCoins.value < amount) {
    uni.showModal({
      title: '提示',
      content: '棠币余额不足，是否前往充值？',
      success: (res) => {
        if (res.confirm) {
          uni.navigateTo({
            url: '/pages/finance/recharge'
          })
        }
      }
    })
    return
  }
  
  try {
    const orderData = {
      gameId: gameId.value,
      coachId: coachId.value,
      serviceType: form.value.serviceType || '陪练',
      duration: duration,
      requirements: form.value.requirements || ''
    }
    
    await purchase(orderData, selectedPayment.value)
    
    // 创建订单
    const orderRes = await gameApi.createOrder(orderData)
    
    uni.showToast({
      title: '下单成功',
      icon: 'success'
    })
    
    // 显示客服弹窗
    if (customerServiceWechat.value) {
      setTimeout(() => {
        showCustomerServiceModal.value = true
      }, 800)
    }
    
    setTimeout(() => {
      uni.navigateTo({
        url: `/pages/game/order-detail?id=${orderRes.data.id}`
      })
    }, 1500)
  } catch (err) {
    uni.showToast({
      title: err.message || '下单失败',
      icon: 'none'
    })
  }
}

const handleCloseCustomerServiceModal = () => {
  showCustomerServiceModal.value = false
}
</script>

<style scoped>
.order-create-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.coach-info-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  display: flex;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.coach-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  margin-right: 30rpx;
}

.coach-avatar-placeholder {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  margin-right: 30rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.coach-avatar-placeholder .placeholder-text {
  color: #fff;
  font-size: 40rpx;
  font-weight: bold;
}

.coach-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.coach-name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.coach-title {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.coach-price {
  font-size: 28rpx;
  color: #ff5722;
  font-weight: bold;
}

.order-form {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
}

.form-item {
  margin-bottom: 30rpx;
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

.picker-view {
  width: 100%;
  height: 80rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  color: #333;
}

.textarea {
  width: 100%;
  min-height: 200rpx;
  padding: 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.price-summary {
  background: #f5f5f5;
  border-radius: 10rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.price-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.price-item.total {
  border-top: 2rpx solid #e0e0e0;
  padding-top: 20rpx;
  margin-top: 20rpx;
}

.price-label {
  font-size: 28rpx;
  color: #666;
}

.price-value {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
}

.price-item.total .price-value {
  font-size: 36rpx;
  color: #ff5722;
}

.payment-section {
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 20rpx;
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
  flex: 1;
  font-size: 28rpx;
}

.payment-balance {
  font-size: 24rpx;
  color: #999;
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

