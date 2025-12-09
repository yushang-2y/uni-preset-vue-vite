<template>
  <view class="coach-list-container">
    <view class="header">
      <text class="title">{{ gameName }} - 教练/服务</text>
    </view>
    
    <view class="coach-list">
      <view 
        v-for="coach in coaches" 
        :key="coach.id"
        class="coach-item"
        @click="goToCoachDetail(coach)"
      >
        <image 
          v-if="coach.avatar"
          :src="coach.avatar" 
          :alt="coach.name || '教练头像'"
          class="coach-avatar"
          mode="aspectFill"
        />
        <view v-else class="coach-avatar-placeholder">
          <text class="placeholder-text">{{ coach.name?.charAt(0) || '教' }}</text>
        </view>
        <view class="coach-info">
          <view class="coach-header">
            <text class="coach-name">{{ coach.name }}</text>
            <text class="coach-rating">⭐ {{ coach.rating }}</text>
          </view>
          <text class="coach-title">{{ coach.title }}</text>
          <view class="coach-tags">
            <text 
              v-for="tag in coach.tags" 
              :key="tag"
              class="tag"
            >
              {{ tag }}
            </text>
          </view>
          <view class="coach-price">
            <text class="price-label">价格：</text>
            <text class="price-amount">¥{{ coach.price }}/小时</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useGameStore } from '@/store/game'
import * as gameApi from '@/api/game'

const gameStore = useGameStore()
const gameId = ref('')
const gameName = ref('')
const coaches = ref([])

onLoad((options) => {
  gameId.value = options.gameId || ''
  gameName.value = options.gameName || '游戏'
})

onMounted(async () => {
  await loadCoaches()
})

const loadCoaches = async () => {
  try {
    const res = await gameApi.getCoaches({ gameId: gameId.value })
    coaches.value = res.data.list || []
    gameStore.setCoaches(coaches.value)
  } catch (err) {
    console.error('加载教练列表失败:', err)
    // 使用模拟数据（使用在线图片作为占位符）
    coaches.value = [
      {
        id: 1,
        name: '张教练',
        title: '职业选手',
        avatar: '',
        rating: 4.8,
        tags: ['上分', '教学', '陪练'],
        price: 50
      },
      {
        id: 2,
        name: '李教练',
        title: '前职业选手',
        avatar: 'https://via.placeholder.com/150/764ba2/ffffff?text=教练',
        rating: 4.9,
        tags: ['上分', '教学'],
        price: 80
      }
    ]
  }
}

const goToCoachDetail = (coach) => {
  uni.navigateTo({
    url: `/pages/game/order-create?coachId=${coach.id}&gameId=${gameId.value}`
  })
}
</script>

<style scoped>
.coach-list-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.header {
  margin-bottom: 30rpx;
}

.title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.coach-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.coach-item {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  display: flex;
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

.coach-info {
  flex: 1;
}

.coach-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10rpx;
}

.coach-name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.coach-rating {
  font-size: 24rpx;
  color: #ff9800;
}

.coach-title {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.coach-tags {
  display: flex;
  gap: 10rpx;
  margin-bottom: 10rpx;
}

.tag {
  font-size: 22rpx;
  padding: 4rpx 12rpx;
  background: #f0f4ff;
  color: #667eea;
  border-radius: 8rpx;
}

.coach-price {
  display: flex;
  align-items: baseline;
}

.price-label {
  font-size: 24rpx;
  color: #999;
}

.price-amount {
  font-size: 32rpx;
  font-weight: bold;
  color: #ff5722;
}
</style>

