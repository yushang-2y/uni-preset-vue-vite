<template>
  <view class="order-taker-list-container">
    <!-- 标签切换 -->
    <view class="tabs">
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 'pending' }"
        @click="switchTab('pending')"
      >
        <text>待接单</text>
        <text v-if="pendingCount > 0" class="badge">{{ pendingCount }}</text>
      </view>
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 'accepted' }"
        @click="switchTab('accepted')"
      >
        <text>我的订单</text>
      </view>
    </view>

    <!-- 订单列表 -->
    <view class="order-list">
      <view v-if="loading" class="loading">
        <text>加载中...</text>
      </view>
      
      <view v-else-if="orderList.length === 0" class="empty">
        <text class="empty-text">{{ activeTab === 'pending' ? '暂无待接单订单' : '暂无订单' }}</text>
      </view>
      
      <view 
        v-else
        v-for="order in filteredOrderList" 
        :key="order.id"
        class="order-card"
        @click="goToOrderDetail(order.id)"
      >
        <view class="order-header">
          <text class="order-no">订单号：{{ order.orderNo || 'ORD' + order.id.slice(-8) }}</text>
          <text 
            class="status" 
            :class="getStatusClass(order.status)"
          >
            {{ getStatusText(order.status) }}
          </text>
        </view>
        
        <view class="order-body">
          <view class="info-row">
            <text class="label">游戏：</text>
            <text class="value">{{ order.gameName || '未知游戏' }}</text>
          </view>
          
          <view class="info-row">
            <text class="label">教练：</text>
            <text class="value">{{ order.coachName || '未知教练' }}</text>
          </view>
          
          <view class="info-row">
            <text class="label">服务时长：</text>
            <text class="value">{{ order.duration || 0 }}小时</text>
          </view>
          
          <view class="info-row">
            <text class="label">订单金额：</text>
            <text class="value price">¥{{ getOrderTakerAmount(order) }}</text>
            <text v-if="order.commissionRate || order.amount" class="commission-hint">
              （抽成后）
            </text>
          </view>
          
          <view class="info-row" v-if="order.requirements">
            <text class="label">需求：</text>
            <text class="value">{{ order.requirements }}</text>
          </view>
          
          <view class="info-row">
            <text class="label">创建时间：</text>
            <text class="value">{{ formatTime(order.createdAt) }}</text>
          </view>
          
          <view class="info-row" v-if="order.orderTakerName && activeTab === 'accepted'">
            <text class="label">接单员：</text>
            <text class="value">{{ order.orderTakerName }}</text>
          </view>
        </view>
        
        <!-- 操作按钮 -->
        <view v-if="activeTab === 'pending' && order.status === 'pending'" class="order-actions">
          <button 
            class="action-btn accept" 
            @click.stop="handleAcceptOrder(order)"
          >
            立即接单
          </button>
        </view>
        
        <view v-if="activeTab === 'accepted' && order.status === 'accepted'" class="order-actions">
          <button 
            class="action-btn start" 
            @click.stop="handleStartOrder(order)"
          >
            开始服务
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useFinanceStore } from '@/store/finance'
import * as gameApi from '@/api/game'
import { ORDER_STATUS } from '@/utils/constants'
import { isOrderTaker } from '@/utils/permission'

const userStore = useUserStore()
const financeStore = useFinanceStore()
const uiStore = useUiStore()

const activeTab = ref('pending') // pending: 待接单, accepted: 我的订单
const orderList = ref([])
const filteredOrderList = ref([]) // 根据等级和时间差过滤后的订单列表
const loading = ref(false)
const pendingCount = ref(0)

// 计算接单员看到的订单金额（抽成后）
const getOrderTakerAmount = (order) => {
  if (!order || !order.amount) return '0.00'
  const commissionRate = order.commissionRate || (financeStore.commissionConfig?.platformRate || 0)
  const amount = order.amount * (1 - commissionRate / 100)
  return amount.toFixed(2)
}

onMounted(() => {
  // 检查权限
  if (!isOrderTaker()) {
    uni.showToast({
      title: '权限不足',
      icon: 'none'
    })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
    return
  }
  
  // 加载配置
  uiStore.restoreFromStorage()
  
  loadOrders()
  
  // 如果是待接单标签，设置定时刷新（检查是否有新订单可以显示）
  if (activeTab.value === 'pending') {
    // 每30秒检查一次是否有新订单可以显示
    setInterval(() => {
      if (activeTab.value === 'pending') {
        filteredOrderList.value = filterOrdersByLevel(orderList.value)
      }
    }, 30000)
  }
})

onShow(() => {
  // 页面显示时刷新订单列表
  loadOrders()
})

const switchTab = (tab) => {
  activeTab.value = tab
  loadOrders()
}

// 根据接单员等级和时间差过滤订单
const filterOrdersByLevel = (orders) => {
  if (activeTab.value !== 'pending') {
    // 已接单的订单不需要过滤
    return orders
  }

  const currentLevel = userStore.orderTakerLevel
  if (!currentLevel) {
    // 如果没有等级，默认只能看到所有订单（或后端返回已过滤的）
    return orders
  }

  uiStore.restoreFromStorage()
  const delayMinutes = uiStore.orderTakerLevelDelay[currentLevel] || 0
  
  if (delayMinutes === 0) {
    // 立即看到，不需要过滤
    return orders
  }

  // 计算当前时间
  const now = new Date().getTime()
  const delayMs = delayMinutes * 60 * 1000

  // 过滤：只显示订单创建时间 + 延迟时间 <= 当前时间的订单
  return orders.filter(order => {
    if (!order.createdAt) return true
    const orderTime = new Date(order.createdAt).getTime()
    return (orderTime + delayMs) <= now
  })
}

const loadOrders = async () => {
  loading.value = true
  try {
    const params = {
      page: 1,
      pageSize: 50
    }
    
    if (activeTab.value === 'pending') {
      // 获取待接单订单（状态为pending，且未被接单）
      params.status = 'pending'
      params.role = 'order_taker' // 用于标识这是接单员查看待接单订单
    } else {
      // 获取已接单订单（当前接单员的订单）
      params.role = 'order_taker' // 后端会根据token识别当前接单员
      // 后端应该返回当前接单员的所有订单（accepted, in_progress, completed）
    }
    
    const res = await gameApi.getOrders(params)
    
    if (res.code === 200 && res.data) {
      orderList.value = res.data.list || []
      
      // 根据接单员等级和时间差过滤订单
      filteredOrderList.value = filterOrdersByLevel(orderList.value)
      
      // 如果是待接单标签，统计数量
      if (activeTab.value === 'pending') {
        pendingCount.value = filteredOrderList.value.length
      }
    } else {
      // 使用模拟数据
      if (activeTab.value === 'pending') {
        orderList.value = [
          {
            id: '1',
            orderNo: 'ORD' + Date.now(),
            gameName: '王者荣耀',
            coachName: '张教练',
            duration: 2,
            amount: 100,
            status: ORDER_STATUS.PENDING,
            requirements: '需要高端局陪练',
            createdAt: new Date().toISOString()
          }
        ]
        filteredOrderList.value = filterOrdersByLevel(orderList.value)
        pendingCount.value = filteredOrderList.value.length
      } else {
        orderList.value = []
        filteredOrderList.value = []
      }
    }
  } catch (err) {
    console.error('加载订单列表失败:', err)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
    orderList.value = []
    filteredOrderList.value = []
  } finally {
    loading.value = false
  }
}

const handleAcceptOrder = async (order) => {
  uni.showModal({
    title: '确认接单',
    content: `确定要接取订单 ${order.orderNo || 'ORD' + order.id.slice(-8)} 吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await gameApi.acceptOrder(order.id)
          uni.showToast({
            title: '接单成功',
            icon: 'success'
          })
          // 刷新订单列表
          await loadOrders()
        } catch (err) {
          uni.showToast({
            title: err.message || '接单失败，订单可能已被其他接单员接取',
            icon: 'none',
            duration: 2000
          })
          // 如果接单失败，刷新列表以更新状态
          await loadOrders()
        }
      }
    }
  })
}

const handleStartOrder = async (order) => {
  try {
    await gameApi.updateOrderStatus(order.id, ORDER_STATUS.IN_PROGRESS)
    uni.showToast({
      title: '订单已开始',
      icon: 'success'
    })
    await loadOrders()
  } catch (err) {
    uni.showToast({
      title: err.message || '操作失败',
      icon: 'none'
    })
  }
}

const goToOrderDetail = (orderId) => {
  uni.navigateTo({
    url: `/pages/game/order-detail?id=${orderId}`
  })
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
.order-taker-list-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.tabs {
  display: flex;
  background: #fff;
  border-bottom: 2rpx solid #f0f0f0;
  position: sticky;
  top: 0;
  z-index: 10;
}

.tab-item {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 30rpx 0;
  font-size: 28rpx;
  color: #666;
  position: relative;
}

.tab-item.active {
  color: #667eea;
  font-weight: bold;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 60rpx;
  height: 4rpx;
  background: #667eea;
  border-radius: 2rpx;
}

.badge {
  display: inline-block;
  min-width: 32rpx;
  height: 32rpx;
  line-height: 32rpx;
  padding: 0 8rpx;
  background: #ff5722;
  color: #fff;
  border-radius: 16rpx;
  font-size: 20rpx;
  margin-left: 8rpx;
  text-align: center;
}

.order-list {
  padding: 30rpx;
}

.loading,
.empty {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 100rpx 0;
  color: #999;
  font-size: 28rpx;
}

.order-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 20rpx;
  border-bottom: 2rpx solid #f0f0f0;
  margin-bottom: 20rpx;
}

.order-no {
  font-size: 26rpx;
  color: #666;
}

.status {
  font-size: 24rpx;
  padding: 6rpx 14rpx;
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
  gap: 16rpx;
}

.info-row {
  display: flex;
  font-size: 26rpx;
}

.label {
  color: #666;
  min-width: 140rpx;
}

.value {
  color: #333;
  flex: 1;
}

.value.price {
  font-size: 30rpx;
  font-weight: bold;
  color: #ff5722;
}

.commission-hint {
  font-size: 20rpx;
  color: #999;
  margin-left: 10rpx;
}

.order-actions {
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 2rpx solid #f0f0f0;
}

.action-btn {
  width: 100%;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  border-radius: 10rpx;
  font-size: 28rpx;
  color: #fff;
  border: none;
}

.action-btn.accept {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.action-btn.start {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}
</style>

