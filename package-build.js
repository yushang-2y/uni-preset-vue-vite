const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const projectRoot = __dirname;
// uni-app 构建输出可能在 dist/mp-weixin 或 dist/build/mp-weixin
let distPath = path.join(projectRoot, 'dist', 'build', 'mp-weixin');
if (!fs.existsSync(distPath)) {
  distPath = path.join(projectRoot, 'dist', 'mp-weixin');
}
const packageDir = path.join(projectRoot, '微信小程序打包');

// 在构建后也检查两个可能的路径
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

console.log('📦 开始打包微信小程序...\n');

// 检查构建目录是否存在
if (!fs.existsSync(distPath)) {
  console.log('❌ 构建目录不存在，正在执行构建...\n');
  try {
    console.log('正在运行构建命令: npm run build:mp-weixin\n');
    
    // 执行构建，显示实时输出
    let buildError = null;
    
    try {
      console.log('开始构建...\n');
      execSync('npm run build:mp-weixin', { 
        cwd: projectRoot, 
        stdio: 'inherit',  // 显示实时输出
        encoding: 'utf8'
      });
      console.log('\n✅ 构建命令执行完成\n');
    } catch (execError) {
      buildError = execError;
      console.error('\n⚠️  构建命令返回了错误状态');
      // 即使有错误，也等待一下看看是否生成了目录（有时构建会部分成功）
      console.log('等待文件系统同步，检查是否生成了构建目录...\n');
    }
    
    // 等待文件系统同步 - 使用同步等待
    const sleep = (ms) => {
      const start = Date.now();
      while (Date.now() - start < ms) {}
    };
    
    let retries = 30;
    let foundPath = null;
    while (!foundPath && retries > 0) {
      foundPath = findDistPath();
      if (!foundPath) {
        console.log(`等待构建完成... (剩余 ${retries} 次重试)`);
        sleep(500); // 等待500毫秒
        retries--;
      }
    }
    
    if (foundPath) {
      distPath = foundPath;
      console.log(`✅ 找到构建目录: ${distPath}\n`);
    } else if (!fs.existsSync(distPath)) {
      console.log('\n❌ 构建失败：dist/mp-weixin 目录仍未生成');
      console.log('可能的原因:');
      console.log('1. 构建过程中出现编译错误');
      console.log('2. 构建配置有问题');
      console.log('3. 依赖未正确安装');
      console.log('\n请手动运行以下命令查看详细错误:');
      console.log('npm run build:mp-weixin');
      if (buildError) {
        console.log('\n捕获到的错误信息:');
        console.log(buildError);
      }
      process.exit(1);
    }
    console.log('✅ 构建完成！\n');
  } catch (error) {
    console.error('\n❌ 构建失败:', error.message);
    if (error.stack) {
      console.error('错误堆栈:', error.stack);
    }
    console.log('\n请手动运行以下命令查看详细错误:');
    console.log('npm run build:mp-weixin');
    process.exit(1);
  }
}

// 检查构建目录（再次尝试查找）
const foundDistPath = findDistPath();
if (foundDistPath) {
  distPath = foundDistPath;
  console.log(`✅ 找到构建目录: ${distPath}\n`);
} else if (!fs.existsSync(distPath)) {
  console.log('❌ 构建目录不存在，请先运行构建命令');
  console.log('检查的路径:');
  console.log(`  - ${path.join(projectRoot, 'dist', 'build', 'mp-weixin')}`);
  console.log(`  - ${path.join(projectRoot, 'dist', 'mp-weixin')}`);
  process.exit(1);
}

console.log('✅ 构建目录存在\n');

// 创建打包文件夹
if (fs.existsSync(packageDir)) {
  console.log('清理旧的打包文件夹...');
  fs.rmSync(packageDir, { recursive: true, force: true });
}

fs.mkdirSync(packageDir, { recursive: true });
console.log(`✅ 创建打包文件夹: ${packageDir}\n`);

// 复制文件
console.log('正在复制文件...\n');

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
    fs.copyFileSync(src, dest);
  }
}

try {
  copyRecursive(distPath, packageDir);
  
  // 统计信息
  const files = getAllFiles(packageDir);
  const totalSize = files.reduce((sum, file) => {
    try {
      return sum + fs.statSync(file).size;
    } catch {
      return sum;
    }
  }, 0);
  
  console.log('✅ 文件复制完成！\n');
  console.log('📊 打包统计:');
  console.log(`   文件数量: ${files.length}`);
  console.log(`   总大小: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   打包目录: ${packageDir}\n`);
  
  // 列出主要文件
  console.log('📁 主要文件:');
  const topLevelFiles = fs.readdirSync(packageDir).slice(0, 10);
  topLevelFiles.forEach(file => {
    const filePath = path.join(packageDir, file);
    const stats = fs.statSync(filePath);
    if (stats.isDirectory()) {
      console.log(`   📁 ${file}/`);
    } else {
      console.log(`   📄 ${file} (${(stats.size / 1024).toFixed(2)} KB)`);
    }
  });
  
  console.log('\n✅ 打包完成！');
  console.log(`\n📦 打包文件位置: ${packageDir}`);
  console.log('\n💡 使用说明:');
  console.log('1. 打开微信开发者工具');
  console.log('2. 选择"导入项目"');
  console.log(`3. 项目目录选择: ${packageDir}`);
  console.log('4. 填写你的小程序 AppID（在 src/manifest.json 中配置）');
  
} catch (error) {
  console.error('❌ 复制文件失败:', error.message);
  process.exit(1);
}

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
