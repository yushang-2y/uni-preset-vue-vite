<template>
  <view class="qrcode-container">
    <view class="qrcode-content">
      <view class="product-info-section">
        <text class="product-name">{{ product.name }}</text>
        <text class="product-price">棠币 {{ product.price }}</text>
      </view>

      <view class="qrcode-section">
        <view class="qrcode-title">商品二维码</view>
        <view class="qrcode-wrapper">
          <image 
            v-if="qrcodeImage && !loading"
            :src="qrcodeImage" 
            alt="商品二维码"
            class="qrcode-image"
            mode="aspectFit"
          />
          <view v-if="loading" class="loading-text">生成中...</view>
          <view v-if="!qrcodeImage && !loading" class="empty-text">二维码生成失败</view>
        </view>
        <text class="qrcode-tip">扫描二维码可快速访问商品详情</text>
      </view>

      <view class="actions-section">
        <button class="save-btn" @click="saveToAlbum" :disabled="!qrcodeImage || loading">
          保存到相册
        </button>
        <button class="share-btn" @click="shareQRCode" :disabled="!qrcodeImage || loading">
          分享二维码
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useProductStore } from '@/store/product'
import * as productApi from '@/api/product'
import { generateProductQRUrl } from '@/utils/qrcode'

const productStore = useProductStore()
const productId = ref('')
const product = ref(null)
const qrcodeImage = ref('')
const qrcodeSize = ref(200)
const loading = ref(false)

onLoad((options) => {
  productId.value = options.id || ''
  if (!productId.value && productStore.currentProduct) {
    product.value = productStore.currentProduct
    productId.value = product.value.id
  }
})

onMounted(async () => {
  await loadProductInfo()
  await generateQRCode()
})

const loadProductInfo = async () => {
  if (product.value) return
  
  if (!productId.value) {
    uni.showToast({
      title: '商品信息错误',
      icon: 'none'
    })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
    return
  }

  try {
    const res = await productApi.getProductDetail(productId.value)
    product.value = res.data
  } catch (err) {
    console.error('加载商品信息失败:', err)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

const generateQRCode = async () => {
  if (!productId.value) return

  loading.value = true
  
  try {
    // 方案1：优先调用后端API生成二维码（推荐）
    try {
      const res = await productApi.generateProductQRCode(productId.value)
      qrcodeImage.value = res.data.qrcodeUrl || res.data.imageUrl || res.data
      loading.value = false
      return
    } catch (apiError) {
      console.warn('后端API生成失败，使用备用方案:', apiError)
    }

    // 方案2：使用在线API生成二维码（备用方案）
    // 生成商品详情页URL
    const qrUrl = generateProductQRUrl(productId.value)
    
    // 构建完整的URL（包含域名）
    // 注意：实际使用时需要替换为你的实际域名
    const baseUrl = process.env.NODE_ENV === 'development' 
      ? 'http://localhost:8080' 
      : 'https://your-domain.com'
    const fullUrl = `${baseUrl}${qrUrl}`
    
    // 使用在线二维码生成API（免费服务）
    const onlineQRUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${qrcodeSize.value * 2}x${qrcodeSize.value * 2}&data=${encodeURIComponent(fullUrl)}&format=png`
    
    qrcodeImage.value = onlineQRUrl
    loading.value = false
    
    // 方案3：如果需要在本地生成，可以安装uqrcode插件
    // npm install uqrcode
    // 然后使用uqrcode生成二维码到canvas
  } catch (err) {
    console.error('生成二维码失败:', err)
    uni.showToast({
      title: '生成失败，请重试',
      icon: 'none'
    })
    loading.value = false
  }
}

const saveToAlbum = async () => {
  if (!qrcodeImage.value) {
    uni.showToast({
      title: '二维码未生成',
      icon: 'none'
    })
    return
  }

  try {
    // 如果是网络图片，需要先下载
    if (qrcodeImage.value.startsWith('http')) {
      uni.downloadFile({
        url: qrcodeImage.value,
        success: (res) => {
          if (res.statusCode === 200) {
            uni.saveImageToPhotosAlbum({
              filePath: res.tempFilePath,
              success: () => {
                uni.showToast({
                  title: '已保存到相册',
                  icon: 'success'
                })
              },
              fail: (err) => {
                if (err.errMsg.includes('auth deny')) {
                  uni.showModal({
                    title: '需要授权',
                    content: '需要您授权保存图片到相册',
                    success: (modalRes) => {
                      if (modalRes.confirm) {
                        uni.openSetting()
                      }
                    }
                  })
                } else {
                  uni.showToast({
                    title: '保存失败',
                    icon: 'none'
                  })
                }
              }
            })
          }
        },
        fail: () => {
          uni.showToast({
            title: '下载失败',
            icon: 'none'
          })
        }
      })
    } else {
      // 本地图片直接保存
      uni.saveImageToPhotosAlbum({
        filePath: qrcodeImage.value,
        success: () => {
          uni.showToast({
            title: '已保存到相册',
            icon: 'success'
          })
        },
        fail: (err) => {
          if (err.errMsg.includes('auth deny')) {
            uni.showModal({
              title: '需要授权',
              content: '需要您授权保存图片到相册',
              success: (modalRes) => {
                if (modalRes.confirm) {
                  uni.openSetting()
                }
              }
            })
          } else {
            uni.showToast({
              title: '保存失败',
              icon: 'none'
            })
          }
        }
      })
    }
  } catch (err) {
    uni.showToast({
      title: '保存失败',
      icon: 'none'
    })
  }
}

const shareQRCode = () => {
  if (!qrcodeImage.value) {
    uni.showToast({
      title: '二维码未生成',
      icon: 'none'
    })
    return
  }

  // 使用uni.share分享
  uni.share({
    provider: 'weixin',
    scene: 'WXSceneSession',
    type: 2,
    imageUrl: qrcodeImage.value,
    success: () => {
      uni.showToast({
        title: '分享成功',
        icon: 'success'
      })
    },
    fail: (err) => {
      // 如果分享失败，提供保存选项
      uni.showModal({
        title: '分享失败',
        content: '是否保存二维码到相册后手动分享？',
        success: (res) => {
          if (res.confirm) {
            saveToAlbum()
          }
        }
      })
    }
  })
}
</script>

<style scoped>
.qrcode-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qrcode-content {
  width: 100%;
  max-width: 600rpx;
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx;
}

.product-info-section {
  text-align: center;
  margin-bottom: 40rpx;
  padding-bottom: 30rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.product-name {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.product-price {
  display: block;
  font-size: 32rpx;
  color: #667eea;
  font-weight: bold;
}

.qrcode-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 40rpx;
}

.qrcode-title {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 30rpx;
}

.qrcode-wrapper {
  position: relative;
  width: 400rpx;
  height: 400rpx;
  background: #fff;
  border: 4rpx solid #f5f5f5;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
}

.qrcode-image {
  width: 100%;
  height: 100%;
  border-radius: 15rpx;
}

.loading-text,
.empty-text {
  font-size: 28rpx;
  color: #999;
  text-align: center;
}

.qrcode-tip {
  font-size: 24rpx;
  color: #999;
  text-align: center;
}

.actions-section {
  display: flex;
  gap: 20rpx;
}

.save-btn,
.share-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 15rpx;
  font-size: 28rpx;
  font-weight: bold;
}

.save-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.share-btn {
  background: #f5f5f5;
  color: #333;
}

.save-btn[disabled],
.share-btn[disabled] {
  background: #ccc;
  color: #999;
}
</style>

