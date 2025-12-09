<template>
  <view class="profile-container">
    <!-- 用户信息卡片 -->
    <view v-if="userInfo" class="user-card">
      <view class="user-info">
        <image 
          v-if="userInfo.avatar"
          :src="userInfo.avatar" 
          :alt="userInfo.username || '用户头像'"
          class="avatar"
          mode="aspectFill"
        />
        <view v-else class="avatar-placeholder">
          <text class="placeholder-text">{{ userInfo.username?.charAt(0) || '用' }}</text>
        </view>
        <view class="user-details">
          <text class="username">{{ userInfo.username || '未登录' }}</text>
          <text class="role">{{ getRoleName(userInfo.role) }}</text>
        </view>
      </view>
      <view class="star-coins">
        <text class="coins-label">棠币</text>
        <text class="coins-amount">{{ starCoins }}</text>
      </view>
      <view v-if="isOrderTaker && incomeBalance > 0" class="income-balance">
        <text class="income-label">收入余额</text>
        <text class="income-amount">¥{{ incomeBalance }}</text>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view v-if="userInfo" class="menu-section">
      <view class="menu-item" @click="goToRecharge">
        <text class="menu-icon">💰</text>
        <text class="menu-text">充值</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item" @click="goToPurchaseHistory">
        <text class="menu-icon">📊</text>
        <text class="menu-text">消费记录</text>
        <text class="menu-arrow">></text>
      </view>
      <view v-if="isManager" class="menu-item" @click="goToProductManage">
        <text class="menu-icon">📦</text>
        <text class="menu-text">商品管理</text>
        <text class="menu-arrow">></text>
      </view>
      <view v-if="isOrderTaker" class="menu-item" @click="goToOrderTakerList">
        <text class="menu-icon">📋</text>
        <text class="menu-text">我的订单</text>
        <text class="menu-arrow">></text>
      </view>
      <view v-if="isOrderTaker" class="menu-item" @click="goToWithdraw">
        <text class="menu-icon">💵</text>
        <text class="menu-text">收入提现</text>
        <text class="menu-arrow">></text>
      </view>
      <view v-if="isManager" class="menu-item" @click="goToOrderTakerManage">
        <text class="menu-icon">👥</text>
        <text class="menu-text">接单员管理</text>
        <text class="menu-arrow">></text>
      </view>
      <view 
        v-if="isPrimaryAdmin" 
        class="menu-item" 
        @click="goToSubAdminManage"
      >
        <text class="menu-icon">🧑‍💼</text>
        <text class="menu-text">二级管理员管理</text>
        <text class="menu-arrow">></text>
      </view>
      <view 
        v-if="isPrimaryAdmin" 
        class="menu-item" 
        @click="goToModuleVisibility"
      >
        <text class="menu-icon">🛰</text>
        <text class="menu-text">首页板块显示设置</text>
        <text class="menu-arrow">></text>
      </view>
      <view 
        v-if="isPrimaryAdmin" 
        class="menu-item" 
        @click="goToCustomerServiceConfig"
      >
        <text class="menu-icon">💬</text>
        <text class="menu-text">客服信息配置</text>
        <text class="menu-arrow">></text>
      </view>
      <view 
        v-if="isPrimaryAdmin || isSecondaryAdmin" 
        class="menu-item" 
        @click="goToOrderTakerLevelDelayConfig"
      >
        <text class="menu-icon">⏱️</text>
        <text class="menu-text">接单员等级时间差配置</text>
        <text class="menu-arrow">></text>
      </view>
      <view v-if="isManager" class="menu-item" @click="goToChangePassword">
        <text class="menu-icon">🔒</text>
        <text class="menu-text">修改密码</text>
        <text class="menu-arrow">></text>
      </view>
      <view v-if="!isCustomer" class="menu-item" @click="goToRealNameAuth">
        <text class="menu-icon">🆔</text>
        <text class="menu-text">实名认证</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item" @click="handleLogout">
        <text class="menu-icon">🚪</text>
        <text class="menu-text">退出登录</text>
        <text class="menu-arrow">></text>
      </view>
    </view>

    <!-- 登录表单 -->
    <view v-if="!userInfo" class="login-section">
      <view class="login-form">
        <view class="title">登录</view>
        
        <view class="form-item">
          <input 
            v-model="form.username" 
            placeholder="请输入用户名/手机号" 
            class="input"
          />
        </view>
        
        <view class="form-item">
          <input 
            v-model="form.password" 
            type="password" 
            password
            placeholder="请输入密码" 
            class="input"
          />
        </view>
        
        <button 
          class="login-btn" 
          :loading="loading"
          @click="handleLogin"
        >
          登录
        </button>
        
        <view class="register-link" @click="goToRegister">
          <text>还没有账号？</text>
          <text class="register-text">立即注册</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { useAuth } from '@/composables/useAuth'
import { getRoleName } from '@/utils/role'
import { isManager as checkManager, isCustomer as checkCustomer, isPrimaryAdmin as checkPrimaryAdmin, isOrderTaker as checkOrderTaker } from '@/utils/permission'
import { ORDER_TAKER_LEVELS, ORDER_TAKER_LEVEL_NAMES } from '@/utils/constants'

const userStore = useUserStore()
const { login, loading, fetchUserInfo } = useAuth()

const isManager = computed(() => checkManager())
const isCustomer = computed(() => checkCustomer())
const isPrimaryAdmin = computed(() => checkPrimaryAdmin())
const isOrderTaker = computed(() => checkOrderTaker())
const userInfo = computed(() => userStore.userInfo)
const starCoins = computed(() => userStore.starCoins)
const incomeBalance = computed(() => userStore.incomeBalance)

const form = ref({
  username: '',
  password: ''
})

onMounted(async () => {
  if (userStore.token) {
    try {
      await fetchUserInfo()
    } catch (err) {
      console.error('获取用户信息失败:', err)
    }
  }
})

const handleLogin = async () => {
  if (!form.value.username || !form.value.password) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }
  
  try {
    await login(form.value.username, form.value.password)
    uni.showToast({
      title: '登录成功',
      icon: 'success'
    })
    
    // 刷新页面数据
    await fetchUserInfo()
  } catch (err) {
    uni.showToast({
      title: err.message || '登录失败',
      icon: 'none'
    })
  }
}

const handleLogout = () => {
  uni.showModal({
    title: '确认退出',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
        uni.showToast({
          title: '已退出',
          icon: 'success'
        })
      }
    }
  })
}

const goToRecharge = () => {
  uni.navigateTo({
    url: '/pages/finance/recharge'
  })
}

const goToPurchaseHistory = () => {
  uni.navigateTo({
    url: '/pages/finance/purchase-history'
  })
}

const goToProductManage = () => {
  uni.navigateTo({
    url: '/pages/product/manage'
  })
}

const goToOrderTakerManage = () => {
  uni.navigateTo({
    url: '/pages/admin/order-taker-manage'
  })
}

const goToSubAdminManage = () => {
  uni.navigateTo({
    url: '/pages/admin/sub-admin-manage'
  })
}

const goToModuleVisibility = () => {
  uni.navigateTo({
    url: '/pages/admin/module-visibility'
  })
}

const goToCustomerServiceConfig = () => {
  uni.navigateTo({
    url: '/pages/admin/customer-service-config'
  })
}

const goToChangePassword = () => {
  uni.navigateTo({
    url: '/pages/admin/change-password'
  })
}

const goToRealNameAuth = () => {
  uni.navigateTo({
    url: '/pages/user/real-name-auth'
  })
}

const goToRegister = () => {
  uni.navigateTo({
    url: '/pages/register/register'
  })
}

const goToOrderTakerLevelDelayConfig = () => {
  uni.navigateTo({
    url: '/pages/admin/order-taker-level-delay-config'
  })
}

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

const goToOrderTakerList = () => {
  uni.navigateTo({
    url: '/pages/game/order-taker-list'
  })
}
</script>

<style scoped>
.profile-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.user-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #fff;
}

.user-info {
  display: flex;
  align-items: center;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  margin-right: 20rpx;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
}

.avatar-placeholder {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  margin-right: 20rpx;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.avatar-placeholder .placeholder-text {
  color: #fff;
  font-size: 36rpx;
  font-weight: bold;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.username {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.role {
  font-size: 24rpx;
  opacity: 0.9;
}

.star-coins,
.income-balance {
  text-align: right;
}

.coins-label,
.income-label {
  display: block;
  font-size: 24rpx;
  opacity: 0.9;
  margin-bottom: 10rpx;
}

.coins-amount,
.income-amount {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
}

.income-balance {
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 2rpx solid rgba(255, 255, 255, 0.2);
}

.income-amount {
  color: #52c41a;
}

.order-taker-level {
  text-align: right;
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 2rpx solid rgba(255, 255, 255, 0.2);
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10rpx;
}

.level-label {
  font-size: 24rpx;
  opacity: 0.9;
}

.level-badge {
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
  font-size: 26rpx;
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

.menu-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 20rpx 0;
  margin-bottom: 30rpx;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-icon {
  font-size: 40rpx;
  margin-right: 20rpx;
}

.menu-text {
  flex: 1;
  font-size: 28rpx;
  color: #333;
}

.menu-arrow {
  font-size: 32rpx;
  color: #999;
}

.login-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx;
}

.login-form {
  width: 100%;
}

.title {
  font-size: 48rpx;
  font-weight: bold;
  text-align: center;
  margin-bottom: 60rpx;
  color: #333;
}

.form-item {
  margin-bottom: 30rpx;
}

.input {
  width: 100%;
  height: 88rpx;
  padding: 0 30rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.login-btn {
  width: 100%;
  height: 88rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 10rpx;
  margin-top: 40rpx;
  font-size: 32rpx;
}

.register-link {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 30rpx;
  font-size: 28rpx;
  color: #666;
}

.register-text {
  color: #667eea;
  font-weight: bold;
  margin-left: 10rpx;
}
</style>

