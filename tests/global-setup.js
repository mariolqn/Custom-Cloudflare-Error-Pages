const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

async function globalSetup() {
  console.log('🚀 Starting global test setup...');
  
  // Ensure test results directories exist
  const dirs = [
    'test-results',
    'test-results/validation',
    'test-results/accessibility', 
    'test-results/performance',
    'test-results/security',
    'test-results/cross-browser',
    'test-results/visual',
    'test-results/playwright-report',
    'test-results/playwright-artifacts'
  ];
  
  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`📁 Created directory: ${dir}`);
    }
  });
  
  // Generate sitemap for Pa11y CI
  const htmlFiles = fs.readdirSync('.')
    .filter(file => file.endsWith('.html') && !file.startsWith('localhost_'))
    .map(file => `http://localhost:8080/${file}`);
    
  fs.writeFileSync('sitemap.txt', htmlFiles.join('\n'));
  console.log('📋 Generated sitemap with', htmlFiles.length, 'pages');
  
  // Validate that all HTML files exist
  const missingFiles = [];
  htmlFiles.forEach(url => {
    const filename = url.split('/').pop();
    if (!fs.existsSync(filename)) {
      missingFiles.push(filename);
    }
  });
  
  if (missingFiles.length > 0) {
    console.error('❌ Missing HTML files:', missingFiles);
    throw new Error(`Missing HTML files: ${missingFiles.join(', ')}`);
  }
  
  console.log('✅ All HTML files validated');
  
  // Test server connectivity
  try {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto('http://localhost:8080/500.html', { timeout: 10000 });
    await page.close();
    await browser.close();
    console.log('✅ Server connectivity verified');
  } catch (error) {
    console.error('❌ Server connectivity test failed:', error.message);
    throw new Error('Server is not accessible. Make sure the server is running on port 8080.');
  }
  
  console.log('🎯 Global setup completed successfully!');
}

module.exports = globalSetup; 