#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const componentsDir = path.join(__dirname, 'src', 'app', 'components');
const files = [
  'Dashboard.jsx',
  'LoanApplication.jsx',
  'LoanDetails.jsx',
  'LoanList.jsx',
  'Login.jsx',
  'Products.jsx',
  'Reports.jsx',
  'ScheduleDetails.jsx',
  'Settings.jsx',
  'StaffLogin.jsx',
  'Underwriting.jsx',
  'Layout.jsx'
];

function convertJsxRuntime(content) {
  // Remove jsx-runtime import
  content = content.replace(/import\s+{\s*jsx\s*,\s*jsxs\s*}\s+from\s+["']react\/jsx-runtime["'];?\n?/g, '');
  content = content.replace(/import\s+{\s*jsx\s*,\s*jsxs\s*,\s*Fragment\s*}\s+from\s+["']react\/jsx-runtime["'];?\n?/g, '');
  
  // Remove @__PURE__ comments
  content = content.replace(/\/\*\s*@__PURE__\s*\*\/\s*/g, '');
  
  // This is complex - for now, just do basic conversions
  // These would need manual review for complex nested structures
  
  return content;
}

console.log('JSX Runtime Conversion Tool');
console.log('==========================\n');

files.forEach(file => {
  const filePath = path.join(componentsDir, file);
  if (fs.existsSync(filePath)) {
    console.log(`Processing ${file}...`);
    try {
      let content = fs.readFileSync(filePath, 'utf8');
      const converted = convertJsxRuntime(content);
      fs.writeFileSync(filePath, converted, 'utf8');
      console.log(`✓ ${file} - imports removed and comments cleaned`);
    } catch (err) {
      console.error(`✗ Error processing ${file}:`, err.message);
    }
  } else {
    console.log(`⚠ ${file} not found`);
  }
});

console.log('\nNote: This script removed imports and @__PURE__ comments.');
console.log('Remaining jsx/jsxs calls need to be converted to JSX syntax manually.');
console.log('See CONVERSION_GUIDE.md for the conversion pattern.\n');
