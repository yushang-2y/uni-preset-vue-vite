<template>
  <view class="purchase-history-container">
    <view class="header-section">
      <view class="balance-card">
        <text class="balance-label">棠币余额</text>
        <text class="balance-amount">{{ starCoins }}</text>
      </view>
    </view>
    
    <view class="tabs-section">
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 'all' }"
        @click="switchTab('all')"
      >
        <text>全部</text>
      </view>
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 'recharge' }"
        @click="switchTab('recharge')"
      >
        <text>充值</text>
      </view>
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 'purchase' }"
        @click="switchTab('purchase')"
      >
        <text>消费</text>
      </view>
    </view>
    
    <view class="records-section">
      <view v-if="loading" class="loading">
        <text>加载中...</text>
      </view>
      
      <view v-else-if="filteredRecords.length === 0" class="empty">
        <text class="empty-icon">📋</text>
        <text class="empty-text">暂无记录</text>
      </view>
      
      <view v-else class="records-list">
        <view 
          v-for="record in filteredRecords" 
          :key="record.id"
          class="record-item"
        >
          <view class="record-header">
            <view class="record-type">
              <text class="type-icon">{{ record.type === 'recharge' ? '💰' : '🎮' }}</text>
              <text class="type-text">{{ record.type === 'recharge' ? '充值' : '消费' }}</text>
            </view>
            <view class="record-amount" :class="record.type">
              <text>{{ record.type === 'recharge' ? '+' : '-' }}{{ record.amount }}</text>
            </view>
          </view>
          
          <view class="record-info">
            <text class="info-label">支付方式：</text>
            <text class="info-value">{{ getPaymentMethodName(record.paymentMethod) }}</text>
          </view>
          
          <view class="record-info" v-if="record.description">
            <text class="info-label">说明：</text>
            <text class="info-value">{{ record.description }}</text>
          </view>
          
          <view class="record-footer">
            <text class="record-time">{{ formatTime(record.createdAt) }}</text>
            <text class="record-status" :class="record.status">
              {{ getStatusText(record.status) }}
            </text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import * as financeApi from '@/api/finance'
import { PAYMENT_METHODS } from '@/utils/constants'

const userStore = useUserStore()
const activeTab = ref('all')
const loading = ref(false)
const rechargeRecords = ref([])
const purchaseRecords = ref([])

const starCoins = computed(() => userStore.starCoins)

const filteredRecords = computed(() => {
  let records = []
  
  // 确保是数组，如果不是则使用空数组
  const rechargeList = Array.isArray(rechargeRecords.value) ? rechargeRecords.value : []
  const purchaseList = Array.isArray(purchaseRecords.value) ? purchaseRecords.value : []
  
  if (activeTab.value === 'recharge') {
    records = rechargeList.map(item => ({
      ...item,
      type: 'recharge'
    }))
  } else if (activeTab.value === 'purchase') {
    records = purchaseList.map(item => ({
      ...item,
      type: 'purchase'
    }))
  } else {
    records = [
      ...rechargeList.map(item => ({ ...item, type: 'recharge' })),
      ...purchaseList.map(item => ({ ...item, type: 'purchase' }))
    ]
  }
  
  // 按时间倒序排列
  return records.sort((a, b) => {
    return new Date(b.createdAt) - new Date(a.createdAt)
  })
})

onMounted(async () => {
  await loadRecords()
})

const switchTab = (tab) => {
  activeTab.value = tab
}

const loadRecords = async () => {
  loading.value = true
  try {
    // 加载充值记录
    try {
      const rechargeRes = await financeApi.getRechargeRecords()
      // 处理不同的数据结构：可能是 data 或 data.list
      const rechargeData = rechargeRes.data
      if (Array.isArray(rechargeData)) {
        rechargeRecords.value = rechargeData
      } else if (rechargeData && Array.isArray(rechargeData.list)) {
        rechargeRecords.value = rechargeData.list
      } else {
        rechargeRecords.value = []
      }
    } catch (err) {
      console.error('加载充值记录失败:', err)
      rechargeRecords.value = []
    }
    
    // 加载消费记录
    try {
      const purchaseRes = await financeApi.getPurchaseRecords()
      // 处理不同的数据结构：可能是 data 或 data.list
      const purchaseData = purchaseRes.data
      if (Array.isArray(purchaseData)) {
        purchaseRecords.value = purchaseData
      } else if (purchaseData && Array.isArray(purchaseData.list)) {
        purchaseRecords.value = purchaseData.list
      } else {
        purchaseRecords.value = []
      }
    } catch (err) {
      console.error('加载消费记录失败:', err)
      purchaseRecords.value = []
    }
  } finally {
    loading.value = false
  }
}

const getPaymentMethodName = (method) => {
  const methodMap = {
    [PAYMENT_METHODS.WECHAT]: '微信支付',
    [PAYMENT_METHODS.ALIPAY]: '支付宝',
    [PAYMENT_METHODS.STAR_COINS]: '棠币支付'
  }
  return methodMap[method] || '未知'
}

const getStatusText = (status) => {
  const statusMap = {
    'pending': '待处理',
    'paid': '已完成',
    'failed': '失败',
    'refunded': '已退款'
  }
  return statusMap[status] || '未知'
}

const formatTime = (time) => {
  if (!time) return ''
  
  // 如果是字符串，尝试转换
  let date
  if (typeof time === 'string') {
    date = new Date(time)
  } else if (time instanceof Date) {
    date = time
  } else {
    return ''
  }
  
  // 检查日期是否有效
  if (isNaN(date.getTime())) {
    return ''
  }
  
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}
</script>

<style scoped>
.purchase-history-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 30rpx;
}

.header-section {
  padding: 30rpx;
}

.balance-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20rpx;
  padding: 40rpx;
  color: #fff;
  text-align: center;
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

.tabs-section {
  display: flex;
  background: #fff;
  padding: 20rpx 30rpx;
  margin-bottom: 20rpx;
  gap: 20rpx;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 15rpx 0;
  font-size: 28rpx;
  color: #666;
  border-bottom: 4rpx solid transparent;
  transition: all 0.3s;
}

.tab-item.active {
  color: #667eea;
  border-bottom-color: #667eea;
  font-weight: bold;
}

.records-section {
  padding: 0 30rpx;
}

.loading, .empty {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
}

.empty-icon {
  font-size: 80rpx;
  display: block;
  margin-bottom: 20rpx;
}

.empty-text {
  font-size: 28rpx;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.record-item {
  background: #fff;
  border-radius: 15rpx;
  padding: 30rpx;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.record-type {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.type-icon {
  font-size: 36rpx;
}

.type-text {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.record-amount {
  font-size: 36rpx;
  font-weight: bold;
}

.record-amount.recharge {
  color: #4caf50;
}

.record-amount.purchase {
  color: #ff5722;
}

.record-info {
  margin-bottom: 15rpx;
  font-size: 26rpx;
  color: #666;
}

.info-label {
  color: #999;
}

.info-value {
  color: #333;
}

.record-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid #f0f0f0;
}

.record-time {
  font-size: 24rpx;
  color: #999;
}

.record-status {
  font-size: 24rpx;
  padding: 5rpx 15rpx;
  border-radius: 10rpx;
}

.record-status.paid {
  background: #e8f5e9;
  color: #4caf50;
}

.record-status.pending {
  background: #fff3e0;
  color: #ff9800;
}

.record-status.failed {
  background: #ffebee;
  color: #f44336;
}

.record-status.refunded {
  background: #f3e5f5;
  color: #9c27b0;
}
</style>

