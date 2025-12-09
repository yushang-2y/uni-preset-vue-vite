<script>
export default {
  onLaunch: function () {
    console.log('App Launch')
    // H5环境下为tabbar图片添加alt属性
    if (process.env.UNI_PLATFORM === 'h5') {
      this.addTabbarAltAttributes()
    }
  },
  onShow: function () {
    console.log('App Show')
    // H5环境下为tabbar图片添加alt属性（页面显示时也检查）
    if (process.env.UNI_PLATFORM === 'h5') {
      setTimeout(() => {
        this.addTabbarAltAttributes()
      }, 100)
    }
  },
  onHide: function () {
    console.log('App Hide')
  },
  methods: {
    addTabbarAltAttributes() {
      // 为tabbar图片添加alt属性
      const tabbarImages = document.querySelectorAll('.uni-tabbar img, .uni-tabbar__icon img')
      const tabbarTexts = document.querySelectorAll('.uni-tabbar__text')
      
      tabbarImages.forEach((img, index) => {
        if (!img.getAttribute('alt') && !img.getAttribute('title')) {
          // 尝试从对应的文本获取标签
          const textElement = tabbarTexts[index]
          const altText = textElement ? textElement.textContent.trim() : ''
          
          // 根据图片路径推断alt文本
          const src = img.getAttribute('src') || ''
          let alt = ''
          
          if (src.includes('home')) {
            alt = '首页'
          } else if (src.includes('finance')) {
            alt = '充值'
          } else if (src.includes('profile')) {
            alt = '我的'
          } else {
            alt = altText || '标签栏图标'
          }
          
          img.setAttribute('alt', alt)
          img.setAttribute('title', alt)
        }
      })
    }
  }
}
</script>

<style>
/*每个页面公共css */

/* 修复 -moz-appearance 兼容性问题 */
.uni-input-input[type='number'],
.uni-input-input[type='digit'],
input[type='number'],
input[type='digit'] {
  -moz-appearance: textfield;
  appearance: textfield;
}

/* 移除数字输入框的上下箭头（WebKit浏览器） */
.uni-input-input[type='number']::-webkit-inner-spin-button,
.uni-input-input[type='number']::-webkit-outer-spin-button,
input[type='number']::-webkit-inner-spin-button,
input[type='number']::-webkit-outer-spin-button {
  -webkit-appearance: none;
  appearance: none;
  margin: 0;
}
</style>
