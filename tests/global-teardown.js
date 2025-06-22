const fs = require('fs');
const path = require('path');

async function globalTeardown() {
  console.log('🧹 Starting global test cleanup...');
  
  // Clean up temporary files
  const tempFiles = [
    'sitemap.txt'
  ];
  
  tempFiles.forEach(file => {
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
      console.log(`🗑️ Removed temporary file: ${file}`);
    }
  });
  
  // Generate final test summary
  const summaryPath = 'test-results/final-summary.json';
  const summary = {
    completedAt: new Date().toISOString(),
    testCategories: {
      validation: checkDirectory('test-results/validation'),
      accessibility: checkDirectory('test-results/accessibility'),
      performance: checkDirectory('test-results/performance'),
      security: checkDirectory('test-results/security'),
      crossBrowser: checkDirectory('test-results/cross-browser'),
      visual: checkDirectory('test-results/visual')
    },
    totalFiles: 0,
    status: 'completed'
  };
  
  // Count total result files
  Object.values(summary.testCategories).forEach(category => {
    summary.totalFiles += category.fileCount;
  });
  
  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));
  console.log(`📊 Generated final summary: ${summaryPath}`);
  
  console.log('✅ Global teardown completed successfully!');
  console.log(`📈 Total test result files generated: ${summary.totalFiles}`);
}

function checkDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) {
    return { exists: false, fileCount: 0, files: [] };
  }
  
  const files = fs.readdirSync(dirPath);
  return {
    exists: true,
    fileCount: files.length,
    files: files
  };
}

module.exports = globalTeardown; 