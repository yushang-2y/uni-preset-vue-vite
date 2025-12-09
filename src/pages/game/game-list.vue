<template>
  <view class="game-list-container">
    <view class="header">
      <text class="title">热门游戏</text>
    </view>
    
    <view class="game-grid">
      <view 
        v-for="game in hotGames" 
        :key="game.id"
        class="game-item"
        @click="goToGameDetail(game)"
      >
        <image 
          v-if="game.cover"
          :src="game.cover" 
          :alt="game.name || '游戏封面'"
          class="game-cover"
          mode="aspectFill"
        />
        <view v-else class="game-cover-placeholder">
          <text class="placeholder-text">{{ game.name }}</text>
        </view>
        <view class="game-info">
          <text class="game-name">{{ game.name }}</text>
          <text class="game-desc">{{ game.description }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useGameStore } from '@/store/game'
import * as gameApi from '@/api/game'

const gameStore = useGameStore()
const hotGames = ref([])

onMounted(async () => {
  await loadHotGames()
})

const loadHotGames = async () => {
  try {
    const res = await gameApi.getHotGames()
    hotGames.value = res.data.list || []
    gameStore.setHotGames(hotGames.value)
  } catch (err) {
    console.error('加载热门游戏失败:', err)
    // 使用模拟数据（使用空字符串，由前端显示占位符）
    hotGames.value = [
      {
        id: 1,
        name: '王者荣耀',
        description: '5v5团队竞技',
        cover: ''
      },
      {
        id: 2,
        name: '和平精英',
        description: '战术竞技手游',
        cover: ''
      },
      {
        id: 3,
        name: '英雄联盟',
        description: 'MOBA经典游戏',
        cover: ''
      }
    ]
  }
}

const goToGameDetail = (game) => {
  gameStore.setCurrentGame(game)
  uni.navigateTo({
    url: `/pages/game/coach-list?gameId=${game.id}&gameName=${game.name}`
  })
}
</script>

<style scoped>
.game-list-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.header {
  margin-bottom: 30rpx;
}

.title {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
}

.game-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
}

.game-item {
  background: #fff;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.game-cover {
  width: 100%;
  height: 300rpx;
}

.game-cover-placeholder {
  width: 100%;
  height: 300rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder-text {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
}

.game-info {
  padding: 20rpx;
}

.game-name {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.game-desc {
  display: block;
  font-size: 24rpx;
  color: #999;
}
</style>

