<template>
  <view class="order-detail-container">
    <view v-if="orderInfo" class="order-card">
      <view class="order-header">
        <text class="order-no">订单号：{{ orderInfo.orderNo }}</text>
        <text 
          class="status" 
          :class="getStatusClass(orderInfo.status)"
        >
          {{ getStatusText(orderInfo.status) }}
        </text>
      </view>
      
      <view class="order-body">
        <view class="info-item">
          <text class="label">游戏：</text>
          <text class="value">{{ orderInfo.gameName }}</text>
        </view>
        
        <view class="info-item">
          <text class="label">教练：</text>
          <text class="value">{{ orderInfo.coachName }}</text>
        </view>
        
        <view class="info-item">
          <text class="label">服务时长：</text>
          <text class="value">{{ orderInfo.duration }}小时</text>
        </view>
        
        <view class="info-item">
          <text class="label">订单金额：</text>
          <text class="value price">¥{{ displayOrderAmount }}</text>
          <view v-if="isOrderTaker && orderInfo.amount" class="commission-info">
            <text class="commission-hint">
              （抽成后价格，实际收入将到账个人空间）
            </text>
          </view>
        </view>
        
        <view class="info-item" v-if="orderInfo.remark">
          <text class="label">备注：</text>
          <text class="value">{{ orderInfo.remark }}</text>
        </view>
        
        <view class="info-item">
          <text class="label">创建时间：</text>
          <text class="value">{{ formatTime(orderInfo.createdAt) }}</text>
        </view>
        
        <view class="info-item" v-if="orderInfo.orderTakerName">
          <text class="label">接单员：</text>
          <text class="value">{{ orderInfo.orderTakerName }}</text>
        </view>
        
        <view class="info-item" v-if="orderInfo.orderTakerId && isOrderTaker && orderInfo.orderTakerId === userStore.userInfo?.id">
          <text class="label">接单状态：</text>
          <text class="value" style="color: #667eea; font-weight: bold;">您已接取此订单</text>
        </view>
      </view>
      
      <!-- 接单员操作 -->
      <view 
        v-if="isOrderTaker && orderInfo.status === 'pending' && !orderInfo.orderTakerId" 
        class="order-actions"
      >
        <button 
          class="action-btn accept" 
          @click="handleAcceptOrder"
        >
          接单
        </button>
      </view>
      
      <!-- 订单已被接取提示 -->
      <view 
        v-if="isOrderTaker && orderInfo.status === 'pending' && orderInfo.orderTakerId && orderInfo.orderTakerId !== userStore.userInfo?.id" 
        class="order-taken-notice"
      >
        <text class="notice-text">⚠️ 此订单已被其他接单员接取</text>
      </view>
      
      <!-- 客户操作 -->
      <view 
        v-if="isCustomer && orderInfo.status === 'in_progress'" 
        class="order-actions"
      >
        <button 
          class="action-btn complete" 
          @click="handleCompleteOrder"
        >
          确认完成
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useGameStore } from '@/store/game'
import * as gameApi from '@/api/game'
import { ORDER_STATUS } from '@/utils/constants'
import { isOrderTaker as checkOrderTaker, isCustomer as checkCustomer } from '@/utils/permission'
import { useFinanceStore } from '@/store/finance'
import * as financeApi from '@/api/finance'

const userStore = useUserStore()
const gameStore = useGameStore()
const financeStore = useFinanceStore()

const isOrderTaker = computed(() => checkOrderTaker())
const isCustomer = computed(() => checkCustomer())

const orderId = ref('')
const orderInfo = ref(null)

// 计算接单员看到的价格（订单金额 - 平台抽成）
const calculateOrderTakerAmount = (amount, commissionRate) => {
  if (!amount) return 0
  if (!commissionRate && financeStore.commissionConfig) {
    // 使用全局抽成配置
    const rate = financeStore.commissionConfig.platformRate || 0
    return amount * (1 - rate / 100)
  }
  if (commissionRate) {
    return amount * (1 - commissionRate / 100)
  }
  return amount
}

// 根据角色显示订单金额
const displayOrderAmount = computed(() => {
  if (!orderInfo.value || !orderInfo.value.amount) return 0
  // 如果是接单员，显示抽成后的价格
  if (isOrderTaker.value) {
    const commissionRate = orderInfo.value.commissionRate || (financeStore.commissionConfig?.platformRate || 0)
    return calculateOrderTakerAmount(orderInfo.value.amount, commissionRate).toFixed(2)
  }
  // 客户看到原价
  return orderInfo.value.amount.toFixed(2)
})

onLoad((options) => {
  orderId.value = options.id || ''
})

onMounted(async () => {
  await loadOrderDetail()
})

const loadOrderDetail = async () => {
  try {
    const res = await gameApi.getOrderDetail(orderId.value)
    orderInfo.value = res.data
  } catch (err) {
    console.error('加载订单详情失败:', err)
    // 使用模拟数据
    orderInfo.value = {
      id: orderId.value,
      orderNo: 'ORD' + Date.now(),
      gameName: '王者荣耀',
      coachName: '张教练',
      duration: 2,
      amount: 100,
      status: ORDER_STATUS.PENDING,
      remark: '',
      createdAt: new Date().toISOString()
    }
  }
}

// 检查是否已有进行中的订单
const checkActiveOrders = async () => {
  try {
    const res = await gameApi.getOrders({
      role: 'order_taker',
      status: 'in_progress,accepted',
      page: 1,
      pageSize: 1
    })
    
    if (res.code === 200 && res.data && res.data.list && res.data.list.length > 0) {
      return true
    }
    return false
  } catch (err) {
    console.error('检查进行中订单失败:', err)
    return false
  }
}

const handleAcceptOrder = async () => {
  // 检查订单是否已被接取
  if (orderInfo.value?.orderTakerId) {
    uni.showToast({
      title: '订单已被接取',
      icon: 'none'
    })
    await loadOrderDetail()
    return
  }
  
  // 检查是否已有进行中的订单
  const hasActiveOrder = await checkActiveOrders()
  if (hasActiveOrder) {
    uni.showModal({
      title: '无法接单',
      content: '您当前已有进行中的订单，请完成后再接取新订单。',
      showCancel: false,
      confirmText: '知道了'
    })
    return
  }
  
  uni.showModal({
    title: '确认接单',
    content: '确定要接取此订单吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await gameApi.acceptOrder(orderId.value)
          uni.showToast({
            title: '接单成功',
            icon: 'success'
          })
          await loadOrderDetail()
        } catch (err) {
          let errorMsg = err.message || '接单失败'
          if (err.message && (err.message.includes('已有订单') || err.message.includes('进行中'))) {
            errorMsg = '您当前已有进行中的订单，无法接取新订单'
          } else if (err.message && err.message.includes('已被接取')) {
            errorMsg = '订单已被其他接单员接取'
          }
          
          uni.showToast({
            title: errorMsg,
            icon: 'none',
            duration: 2000
          })
          // 刷新订单详情
          await loadOrderDetail()
        }
      }
    }
  })
}

const handleCompleteOrder = async () => {
  try {
    await gameApi.updateOrderStatus(orderId.value, ORDER_STATUS.COMPLETED)
    
    // 订单完成后，接单员的收入会自动到账（后端处理）
    // 这里可以提示接单员收入已到账
    uni.showToast({
      title: '订单已完成',
      icon: 'success'
    })
    
    // 如果是接单员查看自己的订单，刷新收入余额
    if (isOrderTaker.value && orderInfo.value?.orderTakerId === userStore.userInfo?.id) {
      // 可以调用API刷新收入余额
      try {
        const balanceRes = await financeApi.getOrderTakerIncomeBalance()
        if (balanceRes.data) {
          userStore.setIncomeBalance(balanceRes.data.balance || balanceRes.data.incomeBalance || 0)
        }
      } catch (err) {
        console.error('刷新收入余额失败:', err)
      }
    }
    
    await loadOrderDetail()
  } catch (err) {
    uni.showToast({
      title: err.message || '操作失败',
      icon: 'none'
    })
  }
}

const getStatusText = (status) => {
  const statusMap = {
    [ORDER_STATUS.PENDING]: '待接单',
    [ORDER_STATUS.ACCEPTED]: '已接单',
    [ORDER_STATUS.IN_PROGRESS]: '进行中',
    [ORDER_STATUS.COMPLETED]: '已完成',
    [ORDER_STATUS.CANCELLED]: '已取消'
  }
  return statusMap[status] || '未知'
}

const getStatusClass = (status) => {
  return {
    pending: status === ORDER_STATUS.PENDING,
    accepted: status === ORDER_STATUS.ACCEPTED,
    in_progress: status === ORDER_STATUS.IN_PROGRESS,
    completed: status === ORDER_STATUS.COMPLETED,
    cancelled: status === ORDER_STATUS.CANCELLED
  }
}

const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}
</script>

<style scoped>
.order-detail-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.order-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 30rpx;
  border-bottom: 2rpx solid #f0f0f0;
  margin-bottom: 30rpx;
}

.order-no {
  font-size: 28rpx;
  color: #333;
}

.status {
  font-size: 24rpx;
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
}

.status.pending {
  background: #fff3cd;
  color: #856404;
}

.status.accepted {
  background: #d1ecf1;
  color: #0c5460;
}

.status.in_progress {
  background: #d4edda;
  color: #155724;
}

.status.completed {
  background: #d4edda;
  color: #155724;
}

.status.cancelled {
  background: #f8d7da;
  color: #721c24;
}

.order-body {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.info-item {
  display: flex;
  font-size: 28rpx;
}

.label {
  color: #666;
  min-width: 160rpx;
}

.commission-info {
  margin-top: 10rpx;
}

.commission-hint {
  font-size: 22rpx;
  color: #999;
}

.value {
  color: #333;
  flex: 1;
}

.value.price {
  font-size: 32rpx;
  font-weight: bold;
  color: #ff5722;
}

.order-actions {
  margin-top: 30rpx;
  padding-top: 30rpx;
  border-top: 2rpx solid #f0f0f0;
}

.action-btn {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  border-radius: 10rpx;
  font-size: 32rpx;
  color: #fff;
}

.action-btn.accept {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.action-btn.complete {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.order-taken-notice {
  margin-top: 30rpx;
  padding: 20rpx;
  background: #fff3cd;
  border-radius: 10rpx;
  text-align: center;
}

.notice-text {
  font-size: 26rpx;
  color: #856404;
}
</style>

