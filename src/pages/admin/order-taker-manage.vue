<template>
  <view class="manage-container">
    <view class="header">
      <text class="title">接单员管理</text>
      <button class="add-btn" @click="showAddModal">添加接单员</button>
    </view>

    <view class="order-taker-list">
      <view 
        v-for="orderTaker in orderTakers" 
        :key="orderTaker.id"
        class="order-taker-item"
      >
        <view class="user-info">
          <view class="username-row">
            <text class="username">
              {{ orderTaker.username }}
              <text 
                v-if="orderTaker.number" 
                class="order-taker-no"
              >
                #{{ orderTaker.number }}
              </text>
            </text>
            <view 
              v-if="orderTaker.level" 
              class="level-badge"
              :class="getLevelClass(orderTaker.level)"
            >
              {{ getLevelName(orderTaker.level) }}
            </view>
          </view>
          <text class="phone">{{ orderTaker.phone || '未绑定手机' }}</text>
        </view>
        <view class="actions">
          <button class="level-btn" @click="showLevelModal(orderTaker)">设置等级</button>
          <button class="delete-btn" @click="deleteOrderTaker(orderTaker.id)">删除</button>
        </view>
      </view>
    </view>

    <view class="hint">
      <text>说明：接单员编号由系统按先后顺序自动分配，从 1 号开始，永不重复，方便检索。</text>
    </view>

    <!-- 设置等级弹窗 -->
    <view v-if="showLevelModalVisible" class="modal-overlay" @click="closeLevelModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">设置接单员等级</text>
          <text class="close-btn" @click="closeLevelModal">×</text>
        </view>
        <view class="modal-body">
          <view class="current-info">
            <text class="info-text">接单员：{{ editingOrderTaker?.username || '' }}</text>
            <text class="info-text" v-if="editingOrderTaker?.level">
              当前等级：{{ getLevelName(editingOrderTaker.level) }}
            </text>
          </view>
          <view class="level-options">
            <view 
              v-for="level in levelOptions" 
              :key="level.value"
              class="level-option"
              :class="{ active: selectedLevel === level.value }"
              @click="selectedLevel = level.value"
            >
              <text class="level-icon">{{ level.icon }}</text>
              <text class="level-label">{{ level.name }}</text>
              <text v-if="selectedLevel === level.value" class="check-icon">✓</text>
            </view>
          </view>
        </view>
        <view class="modal-footer">
          <button class="cancel-btn" @click="closeLevelModal">取消</button>
          <button class="confirm-btn" @click="saveLevel">保存</button>
        </view>
      </view>
    </view>

    <!-- 添加接单员弹窗 -->
    <view v-if="showModal" class="modal-overlay" @click="closeModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">添加接单员</text>
          <text class="close-btn" @click="closeModal">×</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <label for="ot-username" class="label">用户名</label>
            <input 
              id="ot-username"
              name="username"
              v-model="form.username" 
              placeholder="请输入用户名"
              title="用户名"
              class="input"
              aria-label="用户名"
            />
          </view>
          <view class="form-item">
            <label for="ot-phone" class="label">手机号</label>
            <input 
              id="ot-phone"
              name="phone"
              v-model="form.phone" 
              type="number"
              placeholder="请输入手机号"
              title="手机号"
              class="input"
              aria-label="手机号"
            />
          </view>
          <view class="form-item">
            <label for="ot-password" class="label">密码</label>
            <input 
              id="ot-password"
              name="password"
              v-model="form.password" 
              type="password"
              password
              placeholder="请输入密码（至少6位）"
              class="input"
              aria-label="密码"
            />
          </view>
        </view>
        <view class="modal-footer">
          <button class="cancel-btn" @click="closeModal">取消</button>
          <button class="confirm-btn" @click="saveOrderTaker">保存</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as userApi from '@/api/user'
import { isPrimaryAdmin, isSecondaryAdmin } from '@/utils/permission'
import { ORDER_TAKER_LEVELS, ORDER_TAKER_LEVEL_NAMES } from '@/utils/constants'

const orderTakers = ref([])
const showModal = ref(false)
const showLevelModalVisible = ref(false)
const editingOrderTaker = ref(null)
const selectedLevel = ref(null)
const form = ref({
  username: '',
  phone: '',
  password: ''
})

const levelOptions = [
  { value: ORDER_TAKER_LEVELS.GOLD, name: '金牌', icon: '🥇' },
  { value: ORDER_TAKER_LEVELS.SILVER, name: '银牌', icon: '🥈' },
  { value: ORDER_TAKER_LEVELS.BRONZE, name: '铜牌', icon: '🥉' }
]

const getLevelName = (level) => {
  return ORDER_TAKER_LEVEL_NAMES[level] || '未设置'
}

const getLevelClass = (level) => {
  return {
    'level-gold': level === ORDER_TAKER_LEVELS.GOLD,
    'level-silver': level === ORDER_TAKER_LEVELS.SILVER,
    'level-bronze': level === ORDER_TAKER_LEVELS.BRONZE
  }
}

onMounted(async () => {
  // 权限检查：只有一级或二级管理员可以管理接单员
  if (!isPrimaryAdmin() && !isSecondaryAdmin()) {
    uni.showToast({
      title: '无权限访问',
      icon: 'none'
    })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
    return
  }
  
  await loadOrderTakers()
})

const loadOrderTakers = async () => {
  try {
    const res = await userApi.getOrderTakerList()
    orderTakers.value = res.data.list || []
  } catch (err) {
    console.error('加载接单员列表失败:', err)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

const showAddModal = () => {
  form.value = {
    username: '',
    phone: '',
    password: ''
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const saveOrderTaker = async () => {
  if (!form.value.username || !form.value.password) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }

  if (form.value.password.length < 6) {
    uni.showToast({
      title: '密码长度至少6位',
      icon: 'none'
    })
    return
  }

  try {
    await userApi.registerOrderTaker({
      username: form.value.username,
      phone: form.value.phone,
      password: form.value.password,
      role: 'order_taker'
    })
    
    uni.showToast({
      title: '添加成功',
      icon: 'success'
    })
    
    closeModal()
    await loadOrderTakers()
  } catch (err) {
    uni.showToast({
      title: err.message || '添加失败',
      icon: 'none'
    })
  }
}

const showLevelModal = (orderTaker) => {
  editingOrderTaker.value = orderTaker
  selectedLevel.value = orderTaker.level || null
  showLevelModalVisible.value = true
}

const closeLevelModal = () => {
  showLevelModalVisible.value = false
  editingOrderTaker.value = null
  selectedLevel.value = null
}

const saveLevel = async () => {
  if (!selectedLevel.value) {
    uni.showToast({
      title: '请选择等级',
      icon: 'none'
    })
    return
  }

  try {
    await userApi.setOrderTakerLevel(editingOrderTaker.value.id, selectedLevel.value)
    uni.showToast({
      title: '设置成功',
      icon: 'success'
    })
    closeLevelModal()
    await loadOrderTakers()
  } catch (err) {
    uni.showToast({
      title: err.message || '设置失败',
      icon: 'none'
    })
  }
}

const deleteOrderTaker = async (userId) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这个接单员吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await userApi.deleteOrderTaker(userId)
          uni.showToast({
            title: '删除成功',
            icon: 'success'
          })
          await loadOrderTakers()
        } catch (err) {
          uni.showToast({
            title: err.message || '删除失败',
            icon: 'none'
          })
        }
      }
    }
  })
}
</script>

<style scoped>
.manage-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.add-btn {
  padding: 15rpx 30rpx;
  background: #667eea;
  color: #fff;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.order-taker-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.order-taker-item {
  background: #fff;
  border-radius: 15rpx;
  padding: 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.username {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.order-taker-no {
  font-size: 24rpx;
  color: #667eea;
  margin-left: 10rpx;
}

.phone {
  font-size: 24rpx;
  color: #666;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.level-btn,
.delete-btn {
  padding: 15rpx 30rpx;
  border-radius: 10rpx;
  font-size: 28rpx;
  white-space: nowrap;
}

.level-btn {
  background: #667eea;
  color: #fff;
}

.delete-btn {
  background: #ff6b6b;
  color: #fff;
}

.username-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
  flex-wrap: wrap;
}

.level-badge {
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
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

.current-info {
  padding: 20rpx;
  background: #f5f5f5;
  border-radius: 10rpx;
  margin-bottom: 30rpx;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.info-text {
  font-size: 28rpx;
  color: #333;
}

.level-options {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.level-option {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  position: relative;
}

.level-option.active {
  border-color: #667eea;
  background: #f0f4ff;
}

.level-icon {
  font-size: 40rpx;
  margin-right: 20rpx;
}

.level-label {
  flex: 1;
  font-size: 30rpx;
  color: #333;
  font-weight: bold;
}

.check-icon {
  font-size: 32rpx;
  color: #667eea;
  font-weight: bold;
}

.hint {
  margin-top: 20rpx;
  font-size: 24rpx;
  color: #666;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 90%;
  max-width: 600rpx;
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.modal-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.close-btn {
  font-size: 48rpx;
  color: #999;
  line-height: 1;
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.label {
  font-size: 28rpx;
  color: #333;
}

.input {
  padding: 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.modal-footer {
  display: flex;
  gap: 20rpx;
  margin-top: 40rpx;
}

.cancel-btn,
.confirm-btn {
  flex: 1;
  padding: 20rpx;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.cancel-btn {
  background: #f5f5f5;
  color: #333;
}

.confirm-btn {
  background: #667eea;
  color: #fff;
}
</style>

