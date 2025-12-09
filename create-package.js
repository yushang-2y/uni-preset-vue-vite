const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;

// uni-app 构建输出可能在 dist/mp-weixin 或 dist/build/mp-weixin
function findDistPath() {
  const paths = [
    path.join(projectRoot, 'dist', 'build', 'mp-weixin'),
    path.join(projectRoot, 'dist', 'mp-weixin')
  ];
  for (const p of paths) {
    if (fs.existsSync(p)) {
      return p;
    }
  }
  return null;
}

const distPath = findDistPath() || path.join(projectRoot, 'dist', 'mp-weixin');
const packageDir = path.join(projectRoot, '微信小程序打包');

console.log('📦 开始整理打包文件...\n');

// 检查构建目录
const foundDistPath = findDistPath();
if (!foundDistPath) {
  console.log('❌ 构建目录不存在！');
  console.log('检查的路径:');
  console.log(`  - ${path.join(projectRoot, 'dist', 'build', 'mp-weixin')}`);
  console.log(`  - ${path.join(projectRoot, 'dist', 'mp-weixin')}`);
  console.log('\n请先运行以下命令进行构建:');
  console.log('  npm run build:mp-weixin\n');
  console.log('构建完成后，再运行此脚本整理打包文件。');
  process.exit(1);
}

const actualDistPath = foundDistPath;
console.log(`✅ 找到构建目录: ${actualDistPath}\n`);

console.log('✅ 找到构建目录\n');

// 创建打包文件夹
if (fs.existsSync(packageDir)) {
  console.log('清理旧的打包文件夹...');
  try {
    fs.rmSync(packageDir, { recursive: true, force: true });
    console.log('✅ 旧文件夹已清理\n');
  } catch (error) {
    console.error('清理失败:', error.message);
  }
}

try {
  fs.mkdirSync(packageDir, { recursive: true });
  console.log(`✅ 创建打包文件夹: ${packageDir}\n`);
} catch (error) {
  console.error('创建文件夹失败:', error.message);
  process.exit(1);
}

// 复制文件函数
function copyRecursive(src, dest) {
  const stats = fs.statSync(src);
  
  if (stats.isDirectory()) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    const files = fs.readdirSync(src);
    files.forEach(file => {
      copyRecursive(
        path.join(src, file),
        path.join(dest, file)
      );
    });
  } else {
    const destDir = path.dirname(dest);
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }
    fs.copyFileSync(src, dest);
  }
}

// 复制所有文件
console.log('正在复制文件...\n');
let fileCount = 0;

try {
  copyRecursive(actualDistPath, packageDir);
  
  // 统计文件
  function getAllFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
      const filePath = path.join(dir, file);
      const stats = fs.statSync(filePath);
      if (stats.isDirectory()) {
        getAllFiles(filePath, fileList);
      } else {
        fileList.push(filePath);
      }
    });
    return fileList;
  }
  
  const files = getAllFiles(packageDir);
  fileCount = files.length;
  
  const totalSize = files.reduce((sum, file) => {
    try {
      return sum + fs.statSync(file).size;
    } catch {
      return sum;
    }
  }, 0);
  
  console.log('✅ 文件复制完成！\n');
  console.log('📊 打包统计:');
  console.log(`   文件数量: ${fileCount}`);
  console.log(`   总大小: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   打包目录: ${packageDir}\n`);
  
  // 列出主要文件
  console.log('📁 主要文件:');
  const topLevelFiles = fs.readdirSync(packageDir).slice(0, 15);
  topLevelFiles.forEach(file => {
    const filePath = path.join(packageDir, file);
    try {
      const stats = fs.statSync(filePath);
      if (stats.isDirectory()) {
        const subFiles = fs.readdirSync(filePath).length;
        console.log(`   📁 ${file}/ (${subFiles} 个文件)`);
      } else {
        console.log(`   📄 ${file} (${(stats.size / 1024).toFixed(2)} KB)`);
      }
    } catch (e) {
      console.log(`   📄 ${file}`);
    }
  });
  
  // 检查关键文件
  const keyFiles = ['app.json', 'app.js', 'pages.json'];
  console.log('\n关键文件检查:');
  keyFiles.forEach(file => {
    const filePath = path.join(packageDir, file);
    if (fs.existsSync(filePath)) {
      console.log(`   ✅ ${file}`);
    } else {
      console.log(`   ⚠️  ${file} (未找到)`);
    }
  });
  
  console.log('\n✅ 打包完成！');
  console.log(`\n📦 打包文件位置: ${packageDir}`);
  console.log('\n💡 使用说明:');
  console.log('1. 打开微信开发者工具');
  console.log('2. 选择"导入项目"');
  console.log(`3. 项目目录选择: ${packageDir}`);
  console.log('4. 填写你的小程序 AppID（在 src/manifest.json 中配置）');
  console.log('\n✨ 所有文件已整理到打包文件夹中！');
  
} catch (error) {
  console.error('❌ 复制文件失败:', error.message);
  console.error(error.stack);
  process.exit(1);
}
