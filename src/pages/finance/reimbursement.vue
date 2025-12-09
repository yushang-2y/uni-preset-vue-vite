<template>
  <view class="reimbursement-container">
    <!-- 接单员视图 -->
    <view v-if="isOrderTaker" class="submit-section">
      <view class="section-title">提交报账申请</view>
      
      <view class="form-item">
        <label for="orderNo" class="label">订单号</label>
        <input 
          id="orderNo"
          name="orderNo"
          v-model="form.orderNo" 
          placeholder="请输入订单号" 
          title="订单号"
          class="input"
          aria-label="订单号"
        />
      </view>
      
      <view class="form-item">
        <label for="amount" class="label">报账金额</label>
        <input 
          id="amount"
          name="amount"
          v-model="form.amount" 
          type="digit" 
          placeholder="请输入报账金额" 
          title="报账金额"
          class="input"
          aria-label="报账金额"
        />
      </view>
      
      <view class="form-item">
        <label for="description" class="label">报账说明</label>
        <textarea 
          id="description"
          name="description"
          v-model="form.description" 
          placeholder="请输入报账说明" 
          class="textarea"
          maxlength="200"
          aria-label="报账说明"
        />
      </view>
      
      <button 
        class="submit-btn" 
        :loading="loading"
        @click="handleSubmit"
      >
        提交报账
      </button>
    </view>
    
    <!-- 管理层视图 -->
    <view v-if="isManager" class="approve-section">
      <view class="section-title">报账审核</view>
      
      <view class="record-list">
        <view 
          v-for="record in reimbursementRecords" 
          :key="record.id"
          class="record-item"
        >
          <view class="record-header">
            <text class="order-no">订单号：{{ record.orderNo }}</text>
            <text 
              class="status" 
              :class="getStatusClass(record.status)"
            >
              {{ getStatusText(record.status) }}
            </text>
          </view>
          
          <view class="record-body">
            <text class="amount">金额：¥{{ record.amount }}</text>
            <text class="description">说明：{{ record.description }}</text>
            <text class="time">时间：{{ formatTime(record.createdAt) }}</text>
          </view>
          
          <view 
            v-if="record.status === 'pending'" 
            class="record-actions"
          >
            <button 
              class="action-btn reject" 
              @click="handleApprove(record.id, 'rejected')"
            >
              拒绝
            </button>
            <button 
              class="action-btn approve" 
              @click="handleApprove(record.id, 'approved')"
            >
              通过
            </button>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 报账记录列表 -->
    <view class="records-section">
      <view class="section-title">报账记录</view>
      <view class="record-list">
        <view 
          v-for="record in myRecords" 
          :key="record.id"
          class="record-item"
        >
          <view class="record-header">
            <text class="order-no">订单号：{{ record.orderNo }}</text>
            <text 
              class="status" 
              :class="getStatusClass(record.status)"
            >
              {{ getStatusText(record.status) }}
            </text>
          </view>
          
          <view class="record-body">
            <text class="amount">金额：¥{{ record.amount }}</text>
            <text class="time">时间：{{ formatTime(record.createdAt) }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { useFinanceStore } from '@/store/finance'
import * as financeApi from '@/api/finance'
import { REIMBURSEMENT_STATUS } from '@/utils/constants'
import { isOrderTaker as checkOrderTaker, isManager as checkManager } from '@/utils/permission'

const userStore = useUserStore()
const financeStore = useFinanceStore()

const isOrderTaker = computed(() => checkOrderTaker())
const isManager = computed(() => checkManager())

const loading = ref(false)
const form = ref({
  orderNo: '',
  amount: '',
  description: ''
})

const reimbursementRecords = ref([])
const myRecords = ref([])

onMounted(async () => {
  await loadRecords()
})

const loadRecords = async () => {
  try {
    if (isManager()) {
      const res = await financeApi.getReimbursementRecords({ status: 'pending' })
      reimbursementRecords.value = res.data.list || []
    }
    
    const myRes = await financeApi.getReimbursementRecords()
    myRecords.value = myRes.data.list || []
  } catch (err) {
    console.error('加载报账记录失败:', err)
  }
}

const handleSubmit = async () => {
  if (!form.value.orderNo || !form.value.amount) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }
  
  const amount = parseFloat(form.value.amount)
  if (amount <= 0) {
    uni.showToast({
      title: '请输入有效金额',
      icon: 'none'
    })
    return
  }
  
  loading.value = true
  try {
    await financeApi.submitReimbursement({
      orderNo: form.value.orderNo,
      amount: amount,
      description: form.value.description
    })
    
    uni.showToast({
      title: '提交成功',
      icon: 'success'
    })
    
    form.value = {
      orderNo: '',
      amount: '',
      description: ''
    }
    
    await loadRecords()
  } catch (err) {
    uni.showToast({
      title: err.message || '提交失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

const handleApprove = async (id, status) => {
  try {
    const action = status === 'approved' ? 'approve' : 'reject'
    await financeApi.approveReimbursement(id, { 
      action,
      comment: status === 'approved' ? '审核通过' : '审核拒绝'
    })
    uni.showToast({
      title: status === 'approved' ? '审核通过' : '已拒绝',
      icon: 'success'
    })
    await loadRecords()
  } catch (err) {
    uni.showToast({
      title: err.message || '操作失败',
      icon: 'none'
    })
  }
}

const getStatusText = (status) => {
  const statusMap = {
    [REIMBURSEMENT_STATUS.PENDING]: '待审核',
    [REIMBURSEMENT_STATUS.APPROVED]: '已通过',
    [REIMBURSEMENT_STATUS.REJECTED]: '已拒绝'
  }
  return statusMap[status] || '未知'
}

const getStatusClass = (status) => {
  return {
    pending: status === REIMBURSEMENT_STATUS.PENDING,
    approved: status === REIMBURSEMENT_STATUS.APPROVED,
    rejected: status === REIMBURSEMENT_STATUS.REJECTED
  }
}

const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}
</script>

<style scoped>
.reimbursement-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.submit-section,
.approve-section,
.records-section {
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

.textarea {
  width: 100%;
  min-height: 200rpx;
  padding: 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.submit-btn {
  width: 100%;
  height: 88rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 10rpx;
  font-size: 32rpx;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.record-item {
  padding: 30rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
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

.status.approved {
  background: #d4edda;
  color: #155724;
}

.status.rejected {
  background: #f8d7da;
  color: #721c24;
}

.record-body {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  font-size: 26rpx;
  color: #666;
}

.record-actions {
  display: flex;
  gap: 20rpx;
  margin-top: 20rpx;
}

.action-btn {
  flex: 1;
  height: 70rpx;
  line-height: 70rpx;
  text-align: center;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.action-btn.reject {
  background: #f8d7da;
  color: #721c24;
}

.action-btn.approve {
  background: #d4edda;
  color: #155724;
}
</style>

