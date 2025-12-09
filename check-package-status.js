const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const distPath = path.join(projectRoot, 'dist', 'mp-weixin');
const packageDir = path.join(projectRoot, '微信小程序打包');

console.log('=== 📦 打包状态检查 ===\n');

// 1. 检查构建目录
console.log('1️⃣  构建目录检查:');
if (fs.existsSync(distPath)) {
  const files = fs.readdirSync(distPath);
  const allFiles = getAllFiles(distPath);
  const totalSize = allFiles.reduce((sum, file) => {
    try {
      return sum + fs.statSync(file).size;
    } catch {
      return sum;
    }
  }, 0);
  
  console.log('   ✅ dist/mp-weixin 存在');
  console.log(`   顶层文件/文件夹数: ${files.length}`);
  console.log(`   总文件数: ${allFiles.length}`);
  console.log(`   总大小: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
  
  // 检查关键文件
  const keyFiles = ['app.json', 'app.js', 'pages.json'];
  console.log('\n   关键文件检查:');
  keyFiles.forEach(file => {
    const filePath = path.join(distPath, file);
    if (fs.existsSync(filePath)) {
      const size = fs.statSync(filePath).size;
      console.log(`     ✅ ${file} (${(size / 1024).toFixed(2)} KB)`);
    } else {
      console.log(`     ❌ ${file} (缺失)`);
    }
  });
  
  console.log('\n   主要文件/文件夹:');
  files.slice(0, 10).forEach(file => {
    const filePath = path.join(distPath, file);
    const stats = fs.statSync(filePath);
    if (stats.isDirectory()) {
      const subFiles = fs.readdirSync(filePath).length;
      console.log(`     📁 ${file}/ (${subFiles} 项)`);
    } else {
      console.log(`     📄 ${file} (${(stats.size / 1024).toFixed(2)} KB)`);
    }
  });
} else {
  console.log('   ❌ dist/mp-weixin 不存在');
  console.log('   💡 需要先运行: npm run build:mp-weixin');
}

console.log('\n2️⃣  打包文件夹检查:');
if (fs.existsSync(packageDir)) {
  const files = fs.readdirSync(packageDir);
  const allFiles = getAllFiles(packageDir);
  const totalSize = allFiles.reduce((sum, file) => {
    try {
      return sum + fs.statSync(file).size;
    } catch {
      return sum;
    }
  }, 0);
  
  console.log('   ✅ 微信小程序打包 文件夹存在');
  console.log(`   顶层文件/文件夹数: ${files.length}`);
  console.log(`   总文件数: ${allFiles.length}`);
  console.log(`   总大小: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
  
  console.log('\n   主要文件/文件夹:');
  files.slice(0, 10).forEach(file => {
    const filePath = path.join(packageDir, file);
    const stats = fs.statSync(filePath);
    if (stats.isDirectory()) {
      const subFiles = fs.readdirSync(filePath).length;
      console.log(`     📁 ${file}/ (${subFiles} 项)`);
    } else {
      console.log(`     📄 ${file} (${(stats.size / 1024).toFixed(2)} KB)`);
    }
  });
  
  // 检查关键文件
  const keyFiles = ['app.json', 'app.js', 'pages.json'];
  console.log('\n   关键文件检查:');
  keyFiles.forEach(file => {
    const filePath = path.join(packageDir, file);
    if (fs.existsSync(filePath)) {
      const size = fs.statSync(filePath).size;
      console.log(`     ✅ ${file} (${(size / 1024).toFixed(2)} KB)`);
    } else {
      console.log(`     ❌ ${file} (缺失)`);
    }
  });
} else {
  console.log('   ❌ 微信小程序打包 文件夹不存在');
  console.log('   💡 需要运行: node create-package.js 或 node package-build.js');
}

console.log('\n=== 📊 总结 ===');
if (fs.existsSync(distPath) && fs.existsSync(packageDir)) {
  console.log('✅ 打包已完成！');
  console.log(`📦 打包文件位置: ${packageDir}`);
  console.log('\n💡 下一步:');
  console.log('1. 打开微信开发者工具');
  console.log('2. 选择"导入项目"');
  console.log(`3. 项目目录选择: ${packageDir}`);
  console.log('4. 填写你的小程序 AppID');
} else if (fs.existsSync(distPath)) {
  console.log('⚠️  构建已完成，但未整理打包文件夹');
  console.log('💡 运行: node create-package.js 来整理打包文件');
} else {
  console.log('❌ 打包未完成');
  console.log('💡 需要先运行: npm run build:mp-weixin');
}

function getAllFiles(dir, fileList = []) {
  try {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
      const filePath = path.join(dir, file);
      try {
        const stats = fs.statSync(filePath);
        if (stats.isDirectory()) {
          getAllFiles(filePath, fileList);
        } else {
          fileList.push(filePath);
        }
      } catch (e) {
        // 忽略错误
      }
    });
  } catch (e) {
    // 忽略错误
  }
  return fileList;
}

