const fs = require('fs');
const path = require('path');

const distPath = path.join(__dirname, 'dist', 'mp-weixin');

console.log('正在检查构建结果...\n');

if (fs.existsSync(distPath)) {
  console.log('✅ 构建成功！');
  console.log('构建目录:', distPath);
  console.log('');
  
  const files = fs.readdirSync(distPath);
  console.log('文件数量:', files.length);
  console.log('');
  console.log('主要文件:');
  files.slice(0, 15).forEach(file => {
    const filePath = path.join(distPath, file);
    const stats = fs.statSync(filePath);
    if (stats.isDirectory()) {
      console.log(`  📁 ${file}/`);
    } else {
      console.log(`  📄 ${file} (${(stats.size / 1024).toFixed(2)} KB)`);
    }
  });
  
  // 检查关键文件
  const keyFiles = ['app.json', 'app.js', 'pages.json', 'manifest.json'];
  console.log('\n关键文件检查:');
  keyFiles.forEach(file => {
    const filePath = path.join(distPath, file);
    if (fs.existsSync(filePath)) {
      console.log(`  ✅ ${file}`);
    } else {
      console.log(`  ❌ ${file} (缺失)`);
    }
  });
} else {
  console.log('❌ 构建失败：dist/mp-weixin 目录不存在');
  console.log('\n可能的原因:');
  console.log('1. 构建命令未正确执行');
  console.log('2. 构建过程中出现错误');
  console.log('3. 依赖未正确安装');
  console.log('\n建议:');
  console.log('1. 运行 npm install 确保依赖已安装');
  console.log('2. 运行 npm run build:mp-weixin 重新构建');
  console.log('3. 检查控制台是否有错误信息');
}
