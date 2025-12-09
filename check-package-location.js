const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;

console.log('🔍 检查打包文件位置...\n');

// 检查构建目录
const buildPaths = [
  path.join(projectRoot, 'dist', 'build', 'mp-weixin'),
  path.join(projectRoot, 'dist', 'mp-weixin'),
  path.join(projectRoot, 'dist', 'dev', 'mp-weixin')
];

console.log('1️⃣  构建输出目录:');
let foundBuildPath = null;
buildPaths.forEach((buildPath, index) => {
  if (fs.existsSync(buildPath)) {
    const files = fs.readdirSync(buildPath);
    const allFiles = getAllFiles(buildPath);
    const totalSize = allFiles.reduce((sum, file) => {
      try {
        return sum + fs.statSync(file).size;
      } catch {
        return sum;
      }
    }, 0);
    
    console.log(`   ✅ ${path.relative(projectRoot, buildPath)}`);
    console.log(`      文件数: ${allFiles.length}`);
    console.log(`      大小: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
    foundBuildPath = buildPath;
  } else {
    console.log(`   ❌ ${path.relative(projectRoot, buildPath)} (不存在)`);
  }
});

// 检查打包文件夹
const packageDir = path.join(projectRoot, '微信小程序打包');

console.log('\n2️⃣  打包文件夹:');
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
  
  console.log(`   ✅ ${packageDir}`);
  console.log(`      文件数: ${allFiles.length}`);
  console.log(`      大小: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
  
  console.log('\n   📁 主要文件/文件夹:');
  files.slice(0, 15).forEach(file => {
    const filePath = path.join(packageDir, file);
    try {
      const stats = fs.statSync(filePath);
      if (stats.isDirectory()) {
        const subFiles = fs.readdirSync(filePath).length;
        console.log(`      📁 ${file}/ (${subFiles} 项)`);
      } else {
        console.log(`      📄 ${file} (${(stats.size / 1024).toFixed(2)} KB)`);
      }
    } catch (e) {
      console.log(`      📄 ${file}`);
    }
  });
  
  // 检查关键文件
  const keyFiles = ['app.json', 'app.js', 'pages.json', 'project.config.json'];
  console.log('\n   🔑 关键文件检查:');
  keyFiles.forEach(file => {
    const filePath = path.join(packageDir, file);
    if (fs.existsSync(filePath)) {
      const size = fs.statSync(filePath).size;
      console.log(`      ✅ ${file} (${(size / 1024).toFixed(2)} KB)`);
    } else {
      console.log(`      ❌ ${file} (缺失)`);
    }
  });
} else {
  console.log(`   ❌ ${packageDir} (不存在)`);
  console.log('   💡 运行 node create-package.js 来创建打包文件夹');
}

console.log('\n=== 📊 总结 ===');
if (fs.existsSync(packageDir)) {
  console.log(`\n✅ 打包完成！`);
  console.log(`📦 打包文件位置: ${packageDir}`);
  console.log(`\n💡 使用说明:`);
  console.log(`1. 打开微信开发者工具`);
  console.log(`2. 选择"导入项目"`);
  console.log(`3. 项目目录选择: ${packageDir}`);
  console.log(`4. 填写你的小程序 AppID`);
} else if (foundBuildPath) {
  console.log(`\n⚠️  构建已完成，但未整理打包文件夹`);
  console.log(`构建目录: ${foundBuildPath}`);
  console.log(`💡 运行: node create-package.js 来整理打包文件`);
} else {
  console.log(`\n❌ 未找到构建或打包文件`);
  console.log(`💡 请先运行: npm run build:mp-weixin`);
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
