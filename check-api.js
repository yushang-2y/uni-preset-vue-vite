/**
 * 检查后端 API 是否可访问
 * 使用方法: node check-api.js
 */

const https = require('https');
const http = require('http');

const BASE_URL = 'https://scfrvpjsuole.sealoshzh.site/api';

// 测试端点
const testEndpoints = [
  '/products?status=active',
  '/finance/ranking/customer-consumption',
  '/finance/ranking/order-taker-income'
];

function testEndpoint(path) {
  const url = BASE_URL + path;
  const urlObj = new URL(url);
  
  return new Promise((resolve) => {
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: 'GET',
      timeout: 5000,
      rejectUnauthorized: false // 仅用于测试
    };

    const client = urlObj.protocol === 'https:' ? https : http;
    
    const req = client.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          success: true,
          statusCode: res.statusCode,
          path,
          message: `✓ ${path} - 状态码: ${res.statusCode}`
        });
      });
    });

    req.on('error', (error) => {
      resolve({
        success: false,
        path,
        error: error.message,
        message: `✗ ${path} - 错误: ${error.message}`
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        success: false,
        path,
        error: '请求超时',
        message: `✗ ${path} - 请求超时`
      });
    });

    req.end();
  });
}

async function checkAllEndpoints() {
  console.log('正在检查后端 API 连接...\n');
  console.log(`API 地址: ${BASE_URL}\n`);
  
  const results = await Promise.all(
    testEndpoints.map(endpoint => testEndpoint(endpoint))
  );

  console.log('测试结果:');
  console.log('='.repeat(60));
  
  results.forEach(result => {
    console.log(result.message);
  });
  
  console.log('='.repeat(60));
  
  const successCount = results.filter(r => r.success).length;
  const totalCount = results.length;
  
  console.log(`\n成功: ${successCount}/${totalCount}`);
  
  if (successCount === 0) {
    console.log('\n⚠️  所有端点都无法访问，可能的原因：');
    console.log('1. 后端服务器未启动或无法访问');
    console.log('2. 网络连接问题');
    console.log('3. 域名配置错误');
    console.log('4. 服务器防火墙阻止了连接');
    console.log('\n建议：');
    console.log('- 检查后端服务是否正常运行');
    console.log('- 尝试在浏览器中访问 API 地址');
    console.log('- 检查网络连接和防火墙设置');
    console.log('- 如果是开发环境，确保后端服务已启动');
  } else if (successCount < totalCount) {
    console.log('\n⚠️  部分端点无法访问，请检查后端服务配置');
  } else {
    console.log('\n✓ 所有端点都可以正常访问');
  }
}

checkAllEndpoints().catch(console.error);

