<template>
  <view class="manage-container">
    <view class="header">
      <text class="title">二级管理员管理</text>
      <button class="add-btn" @click="showAddModal">添加二级管理员</button>
    </view>

    <view class="tip">
      <text>说明：二级管理员由一级管理员创建，拥有原管理员业务权限，但不能管理一级管理员。</text>
    </view>

    <!-- 搜索区域 -->
    <view class="search-bar">
      <input
        id="search-keyword"
        name="keyword"
        v-model="keyword"
        class="search-input"
        placeholder="请输入用户名关键字搜索"
        title="搜索关键字"
        confirm-type="search"
        @confirm="handleSearch"
        aria-label="搜索关键字"
      />
      <button class="search-btn" @click="handleSearch">搜索</button>
      <button 
        v-if="keyword" 
        class="reset-btn" 
        @click="resetSearch"
      >
        重置
      </button>
    </view>

    <view class="sub-admin-list">
      <view 
        v-for="admin in filteredSubAdmins" 
        :key="admin.id"
        class="sub-admin-item"
      >
        <view class="user-info">
          <text class="username">{{ admin.username }}</text>
          <text class="role-label">二级管理员</text>
        </view>
        <button class="delete-btn" @click="deleteSubAdmin(admin.id)">删除</button>
      </view>
      <view v-if="subAdmins.length === 0" class="empty-text">暂无二级管理员</view>
    </view>

    <!-- 添加二级管理员弹窗 -->
    <view v-if="showModal" class="modal-overlay" @click="closeModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">添加二级管理员</text>
          <text class="close-btn" @click="closeModal">×</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <label for="sa-username" class="label">用户名</label>
            <input 
              id="sa-username"
              name="username"
              v-model="form.username" 
              placeholder="请输入用户名"
              title="用户名"
              class="input"
              aria-label="用户名"
            />
          </view>
          <view class="form-item">
            <label for="sa-phone" class="label">手机号</label>
            <input 
              id="sa-phone"
              name="phone"
              v-model="form.phone" 
              type="number"
              placeholder="请输入手机号（可选）"
              title="手机号"
              class="input"
              aria-label="手机号"
            />
          </view>
          <view class="form-item">
            <label for="sa-password" class="label">密码</label>
            <input 
              id="sa-password"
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
          <button class="confirm-btn" @click="saveSubAdmin">保存</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import * as userApi from '@/api/user'

const userStore = useUserStore()
const subAdmins = ref([])
const filteredSubAdmins = ref([])
const keyword = ref('')
const showModal = ref(false)
const form = ref({
  username: '',
  phone: '',
  password: ''
})

onMounted(async () => {
  // 仅一级管理员可访问
  if (!userStore.isPrimaryAdmin) {
    uni.showToast({
      title: '仅一级管理员可访问',
      icon: 'none'
    })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
    return
  }

  await loadSubAdmins()
})

const loadSubAdmins = async () => {
  try {
    const res = await userApi.getSubAdminList()
    subAdmins.value = res.data.list || []
    applyFilter()
  } catch (err) {
    console.error('加载二级管理员列表失败:', err)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

// 根据关键字过滤
const applyFilter = () => {
  if (!keyword.value) {
    filteredSubAdmins.value = subAdmins.value.slice()
    return
  }
  const kw = keyword.value.toLowerCase()
  filteredSubAdmins.value = subAdmins.value.filter(item =>
    (item.username || '').toLowerCase().includes(kw)
  )
}

const handleSearch = () => {
  applyFilter()
}

const resetSearch = () => {
  keyword.value = ''
  applyFilter()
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

const saveSubAdmin = async () => {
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
    await userApi.registerSubAdmin({
      username: form.value.username,
      phone: form.value.phone,
      password: form.value.password,
      role: 'sub_admin'
    })

    uni.showToast({
      title: '添加成功',
      icon: 'success'
    })

    closeModal()
    await loadSubAdmins()
  } catch (err) {
    uni.showToast({
      title: err.message || '添加失败',
      icon: 'none'
    })
  }
}

const deleteSubAdmin = async (userId) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这个二级管理员吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await userApi.deleteSubAdmin(userId)
          uni.showToast({
            title: '删除成功',
            icon: 'success'
          })
          await loadSubAdmins()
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
  margin-bottom: 20rpx;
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

.tip {
  font-size: 24rpx;
  color: #666;
  margin-bottom: 20rpx;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.search-input {
  flex: 1;
  height: 70rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 35rpx;
  font-size: 26rpx;
  background: #fff;
}

.search-btn,
.reset-btn {
  padding: 12rpx 24rpx;
  border-radius: 35rpx;
  font-size: 24rpx;
}

.search-btn {
  background: #667eea;
  color: #fff;
}

.reset-btn {
  background: #f5f5f5;
  color: #666;
}

.sub-admin-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.sub-admin-item {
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

.role-label {
  font-size: 24rpx;
  color: #666;
}

.delete-btn {
  padding: 15rpx 30rpx;
  background: #ff6b6b;
  color: #fff;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.empty-text {
  text-align: center;
  color: #999;
  font-size: 28rpx;
  margin-top: 60rpx;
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


