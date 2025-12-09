const fs = require('fs');
const path = require('path');

// 创建简单的 PNG 占位图标 (81x81px)
// 使用最小化的 PNG 格式 (1x1 透明像素，然后通过 base64 扩展)
// 实际上我们会创建一个有效的单色 PNG

const tabbarDir = path.join(__dirname, 'src', 'static', 'tabbar');

// 确保目录存在
if (!fs.existsSync(tabbarDir)) {
  fs.mkdirSync(tabbarDir, { recursive: true });
}

// 创建一个简单的 81x81 PNG 占位图标
// 这是一个最小的有效 PNG 文件 (1x1 透明像素，扩展到 81x81)
// 注意：这只是一个占位符，实际应该使用真实的图标

// 方法：创建一个使用 base64 编码的最小 PNG
// 我们将创建一个简单但有效的 PNG 图标

// 定义需要创建的图标列表
const icons = [
  { name: 'home.png', color: '#7A7E83', label: 'H' },
  { name: 'home-active.png', color: '#667eea', label: 'H' },
  { name: 'finance.png', color: '#7A7E83', label: 'F' },
  { name: 'finance-active.png', color: '#667eea', label: 'F' },
  { name: 'profile.png', color: '#7A7E83', label: 'P' },
  { name: 'profile-active.png', color: '#667eea', label: 'P' },
];

// 创建一个简单的 81x81 单色 PNG 图标
// 这是一个最小的有效 PNG 文件
function createSimplePNG(colorHex, width = 81, height = 81) {
  // PNG 文件头
  const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  
  // 将十六进制颜色转换为 RGB
  const color = parseInt(colorHex.replace('#', ''), 16);
  const r = (color >> 16) & 0xFF;
  const g = (color >> 8) & 0xFF;
  const b = color & 0xFF;
  
  // 由于创建有效的 PNG 比较复杂，我们使用一个更简单的方法：
  // 创建一个使用 Canvas API 的脚本，或者使用 SVG 转 PNG
  // 但实际上，我们可以使用一个在线工具生成的 base64 编码的最小 PNG
  
  // 这里我们创建一个最简单的方法：使用一个有效的 1x1 PNG 并复制像素
  // 但更好的方法是使用 sharp 或 canvas 库
  
  // 为了简化，我们将创建一个最小的有效 PNG 文件
  // 这是一个 1x1 透明 PNG 的 base64 编码
  const transparent1x1 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  
  // 或者创建一个简单的单色 PNG
  // 但由于创建有效的 PNG 需要复杂的编码，我们建议使用工具库
  
  // 临时解决方案：创建一个说明文件，指导用户添加图标
  return null;
}

// 检查是否有 sharp 库可用
let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.log('未安装 sharp 库，请运行: npm install --save-dev sharp');
  process.exit(1);
}

// 使用 sharp 创建图标
async function createIcons() {
  console.log('开始创建 tabBar 图标...\n');
  
  for (const { name, color, label } of icons) {
    const svg = `<svg width="81" height="81" xmlns="http://www.w3.org/2000/svg">
  <rect width="81" height="81" fill="${color}" rx="8"/>
  <text x="40.5" y="48" font-family="Arial, sans-serif" font-size="32" fill="white" text-anchor="middle" dominant-baseline="central" font-weight="bold">${label}</text>
</svg>`;
    
    try {
      await sharp(Buffer.from(svg))
        .resize(81, 81)
        .png()
        .toFile(path.join(tabbarDir, name));
      console.log(`✓ 已创建: ${name}`);
    } catch (err) {
      console.error(`✗ 创建 ${name} 失败:`, err.message);
    }
  }
  
  console.log('\n✓ 所有图标创建完成！');
  console.log(`图标位置: ${tabbarDir}`);
}

// 运行
createIcons().catch(err => {
  console.error('创建图标时出错:', err);
  process.exit(1);
});

