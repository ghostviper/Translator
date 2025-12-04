// State management
let currentMode = 'conversational';
let currentScene = 'business';
let apiConfig = {
  endpoint: '',
  apiKey: '',
  model: 'gpt-3.5-turbo'
};

// DOM elements
const elements = {
  modeBtns: document.querySelectorAll('.mode-btn'),
  sceneBtns: document.querySelectorAll('.scene-btn'),
  sceneSelector: document.getElementById('sceneSelector'),
  sourceLang: document.getElementById('sourceLang'),
  targetLang: document.getElementById('targetLang'),
  inputText: document.getElementById('inputText'),
  outputText: document.getElementById('outputText'),
  translateBtn: document.getElementById('translateBtn'),
  btnText: document.getElementById('btnText'),
  btnLoader: document.getElementById('btnLoader'),
  copyNotification: document.getElementById('copyNotification'),
  settingsBtn: document.getElementById('settingsBtn'),
  settingsPanel: document.getElementById('settingsPanel'),
  apiEndpoint: document.getElementById('apiEndpoint'),
  apiKey: document.getElementById('apiKey'),
  apiModel: document.getElementById('apiModel'),
  saveSettings: document.getElementById('saveSettings'),
  cancelSettings: document.getElementById('cancelSettings')
};

// Initialize
async function init() {
  await loadSettings();
  setupEventListeners();
  detectLanguages();
}

// Load saved settings
async function loadSettings() {
  try {
    const result = await chrome.storage.local.get(['apiConfig']);
    if (result.apiConfig) {
      apiConfig = { ...apiConfig, ...result.apiConfig };
      elements.apiEndpoint.value = apiConfig.endpoint || '';
      elements.apiKey.value = apiConfig.apiKey || '';
      elements.apiModel.value = apiConfig.model || 'gpt-3.5-turbo';
    }
  } catch (error) {
    console.error('Failed to load settings:', error);
  }
}

// Save settings
async function saveSettings() {
  apiConfig = {
    endpoint: elements.apiEndpoint.value.trim(),
    apiKey: elements.apiKey.value.trim(),
    model: elements.apiModel.value.trim() || 'gpt-3.5-turbo'
  };

  try {
    await chrome.storage.local.set({ apiConfig });
    elements.settingsPanel.classList.add('hidden');
    showNotification('设置已保存');
  } catch (error) {
    console.error('Failed to save settings:', error);
    alert('保存失败，请重试');
  }
}

// Setup event listeners
function setupEventListeners() {
  // Mode switching
  elements.modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.dataset.mode;

      if (currentMode === 'formal') {
        elements.sceneSelector.classList.remove('hidden');
      } else {
        elements.sceneSelector.classList.add('hidden');
      }
    });
  });

  // Scene switching
  elements.sceneBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.sceneBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentScene = btn.dataset.scene;
    });
  });

  // Translate button
  elements.translateBtn.addEventListener('click', handleTranslate);

  // Enter key to translate
  elements.inputText.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
      handleTranslate();
    }
  });

  // Settings
  elements.settingsBtn.addEventListener('click', (e) => {
    e.preventDefault();
    elements.settingsPanel.classList.remove('hidden');
  });

  elements.saveSettings.addEventListener('click', saveSettings);

  elements.cancelSettings.addEventListener('click', () => {
    elements.settingsPanel.classList.add('hidden');
  });
}

// Detect and auto-swap languages
function detectLanguages() {
  elements.inputText.addEventListener('input', () => {
    if (elements.sourceLang.value === 'auto') {
      const text = elements.inputText.value;
      const hasEnglish = /[a-zA-Z]/.test(text);
      const hasChinese = /[\u4e00-\u9fa5]/.test(text);

      if (hasEnglish && !hasChinese) {
        elements.targetLang.value = 'zh';
      } else if (hasChinese && !hasEnglish) {
        elements.targetLang.value = 'en';
      }
    }
  });
}

// Handle translation
async function handleTranslate() {
  const inputText = elements.inputText.value.trim();

  if (!inputText) {
    alert('请输入要翻译的文本');
    return;
  }

  if (!apiConfig.endpoint || !apiConfig.apiKey) {
    alert('请先配置 API 设置');
    elements.settingsPanel.classList.remove('hidden');
    return;
  }

  // Show loading state
  elements.translateBtn.disabled = true;
  elements.btnText.textContent = '翻译中...';
  elements.btnLoader.classList.remove('hidden');
  elements.outputText.textContent = '正在翻译...';

  try {
    const translation = await translate(inputText);
    elements.outputText.textContent = translation;
    elements.outputText.classList.add('has-content');

    // Auto copy to clipboard
    await copyToClipboard(translation);
    showNotification('已复制到剪贴板！');
  } catch (error) {
    console.error('Translation error:', error);
    elements.outputText.textContent = `翻译失败: ${error.message}`;
  } finally {
    // Reset button state
    elements.translateBtn.disabled = false;
    elements.btnText.textContent = '翻译';
    elements.btnLoader.classList.add('hidden');
  }
}

// Translate function
async function translate(text) {
  const sourceLang = elements.sourceLang.value;
  const targetLang = elements.targetLang.value;

  const prompt = buildPrompt(text, sourceLang, targetLang);

  const response = await fetch(apiConfig.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiConfig.apiKey}`
    },
    body: JSON.stringify({
      model: apiConfig.model,
      messages: [
        {
          role: 'system',
          content: 'You are a professional translator. Provide only the translation without any explanations or additional text.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content.trim();
}

// Build translation prompt
function buildPrompt(text, sourceLang, targetLang) {
  const langMap = {
    'auto': 'automatically detected language',
    'en': 'English',
    'zh': 'Chinese',
    'ja': 'Japanese',
    'ko': 'Korean',
    'fr': 'French',
    'de': 'German',
    'es': 'Spanish',
    'ru': 'Russian'
  };

  const sourceLangName = langMap[sourceLang] || sourceLang;
  const targetLangName = langMap[targetLang] || targetLang;

  let prompt = '';

  if (currentMode === 'conversational') {
    prompt = `Translate the following text from ${sourceLangName} to ${targetLangName}. Use a conversational, natural speaking style:\n\n${text}`;
  } else {
    // Formal mode
    const sceneMap = {
      'business': 'business/professional',
      'daily': 'daily/casual',
      'technical': 'technical/specialized'
    };
    const sceneStyle = sceneMap[currentScene];

    prompt = `Translate the following text from ${sourceLangName} to ${targetLangName}. Use a formal, written style appropriate for ${sceneStyle} context:\n\n${text}`;
  }

  return prompt;
}

// Copy to clipboard
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    console.error('Failed to copy:', error);
    // Fallback method
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}

// Show notification
function showNotification(message) {
  elements.copyNotification.textContent = message;
  elements.copyNotification.classList.remove('hidden');

  setTimeout(() => {
    elements.copyNotification.classList.add('hidden');
  }, 2000);
}

// Initialize on load
document.addEventListener('DOMContentLoaded', init);
