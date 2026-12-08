const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

// Load i18n module cleanly in Node context
const rootDir = path.resolve(__dirname, '..');
const storage = {};
global.localStorage = {
  getItem: (k) => (Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null),
  setItem: (k, v) => { storage[k] = String(v); }
};
global.document = {
  documentElement: { lang: 'en' },
  title: '',
  querySelector: () => null,
  querySelectorAll: () => [],
  getElementById: () => null
};

require(path.join(rootDir, 'public/js/i18n.js'));
const { I18n } = global;

console.log('======================================================');
console.log('  NAGARDRISTI AI BILINGUAL (EN + KN) TEST SUITE');
console.log('======================================================');

// 1. Verify SVG flag assets exist and depict the proper flags
const indiaSvg = fs.readFileSync(path.join(rootDir, 'public/assets/flag-india.svg'), 'utf8');
const kaSvg = fs.readFileSync(path.join(rootDir, 'public/assets/flag-karnataka.svg'), 'utf8');
assert(indiaSvg.includes('#FF9933') && indiaSvg.includes('#138808') && indiaSvg.includes('#000080'), 'Indian flag SVG contains saffron, green, and chakra navy blue');
assert(kaSvg.includes('#FFD500') && kaSvg.includes('#DE1B24') && !kaSvg.includes('#138808'), 'Kannada flag SVG contains yellow/red bicolor without green Indian stripe');

// 2. Default language is English
I18n.init();
assert.strictEqual(I18n.getLanguage(), 'en', 'Default language must be English');
assert.strictEqual(I18n.t('nav.home'), 'Home');

// 3. Switch to Kannada and verify required glossary translations
I18n.setLanguage('kn', { silent: true });
assert.strictEqual(I18n.getLanguage(), 'kn');
assert.strictEqual(global.localStorage.getItem('nagardristi_lang'), 'kn', 'Language saved to localStorage');
assert.strictEqual(global.document.documentElement.lang, 'kn', 'document.documentElement.lang updated');

const requiredKn = [
  ['nav.home', 'ಮುಖಪುಟ'],
  ['home.heroBtn', 'ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ'],
  ['nav.myComplaints', 'ನನ್ನ ದೂರುಗಳು'],
  ['nav.trackStatus', 'ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ'],
  ['table.location', 'ಸ್ಥಳ'],
  ['report.step1Label', 'ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ'],
  ['table.severity', 'ತೀವ್ರತೆ'],
  ['nav.hotspotMap', 'ಸಮಸ್ಯೆಗಳ ಸಾಂದ್ರತಾ ನಕ್ಷೆ'],
  ['status.REPORTED', 'ವರದಿಯಾಗಿದೆ'],
  ['status.ASSIGNED', 'ನಿಯೋಜಿಸಲಾಗಿದೆ'],
  ['status.IN_PROGRESS', 'ಪ್ರಗತಿಯಲ್ಲಿದೆ'],
  ['status.COMPLETED', 'ಪೂರ್ಣಗೊಂಡಿದೆ'],
  ['report.step4Label', 'ಸಲ್ಲಿಸಿ'],
  ['common.cancel', 'ರದ್ದುಮಾಡಿ'],
  ['common.save', 'ಉಳಿಸಿ'],
  ['common.search', 'ಹುಡುಕಿ'],
  ['common.loading', 'ಲೋಡ್ ಆಗುತ್ತಿದೆ'],
  ['common.success', 'ಯಶಸ್ವಿಯಾಗಿದೆ'],
  ['common.error', 'ದೋಷ'],
  ['common.logout', 'ಲಾಗ್‌ಔಟ್'],
  ['lang.kannada', 'ಕನ್ನಡ']
];

for (const [key, expected] of requiredKn) {
  assert.strictEqual(I18n.t(key), expected, `Translation mismatch for ${key}`);
}

// 4. Verify domain helper translations
assert.strictEqual(I18n.translateIssue('Pothole'), 'ರಸ್ತೆ ಗುಂಡಿ');
assert.strictEqual(I18n.translateIssue('Road crack'), 'ರಸ್ತೆ ಬಿರುಕು');
assert.strictEqual(I18n.translateIssue('Broken streetlight'), 'ಕೆಟ್ಟ ಬೀದಿದೀಪ');
assert.strictEqual(I18n.translateIssue('Water leakage'), 'ನೀರು ಸೋರಿಕೆ');
assert.strictEqual(I18n.translateIssue('Garbage/waste'), 'ಕಸ / ತ್ಯಾಜ್ಯ');
assert.strictEqual(I18n.translateIssue('Damaged footpath'), 'ಹಾಳಾದ ಪಾದಚಾರಿ ಮಾರ್ಗ');
assert.strictEqual(I18n.translateIssue('Damaged drainage'), 'ಹಾಳಾದ ಚರಂಡಿ');
assert.strictEqual(I18n.translateIssue('Unable to Identify'), 'ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ');
assert.strictEqual(I18n.translateStatus('IN_PROGRESS'), 'ಪ್ರಗತಿಯಲ್ಲಿದೆ');
assert.strictEqual(I18n.translateSeverity('High'), 'ಹೆಚ್ಚು');
assert.strictEqual(I18n.translatePriority('CRITICAL'), 'ಅತ್ಯಂತ ಗಂಭೀರ');
assert.strictEqual(I18n.translateDepartment('Roads & Bridges'), 'ರಸ್ತೆಗಳು ಮತ್ತು ಸೇತುವೆಗಳು');
assert.strictEqual(I18n.translateSuggestedAction('Road maintenance required'), 'ರಸ್ತೆ ನಿರ್ವಹಣೆ ಅಗತ್ಯವಿದೆ');

// 5. Verify English fallback and switching back to English
assert.strictEqual(I18n.t('missing.test.key'), 'missing.test.key');
I18n.setLanguage('en', { silent: true });
assert.strictEqual(I18n.getLanguage(), 'en');
assert.strictEqual(I18n.translateIssue('Pothole'), 'Pothole');
assert.strictEqual(I18n.translateStatus('COMPLETED'), 'Completed');

// 6. Verify HTML has flag references & language switcher buttons
const indexHtml = fs.readFileSync(path.join(rootDir, 'public/index.html'), 'utf8');
assert(indexHtml.includes('assets/flag-india.svg'), 'index.html includes Indian flag SVG');
assert(indexHtml.includes('assets/flag-karnataka.svg'), 'index.html includes Kannada flag SVG');
assert(indexHtml.includes('id="lang-btn-en"') && indexHtml.includes('id="lang-btn-kn"'), 'index.html includes clickable lang buttons');
assert(indexHtml.includes('js/i18n.js'), 'index.html loads js/i18n.js');

console.log('ALL BILINGUAL TRANSLATION & ASSET CHECKS PASSED! ✅');
