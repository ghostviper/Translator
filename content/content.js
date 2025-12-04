// State
let isTranslatorOpen = false;
let translatorPanel = null;
let currentMode = 'conversational';
let currentScene = 'business';
let apiConfig = {
  endpoint: '',
  apiKey: '',
  model: 'gpt-3.5-turbo'
};

// Create floating button
function createFloatingButton() {
  // Check if button already exists
  if (document.getElementById('llm-translator-float-btn')) {
    return;
  }

  const button = document.createElement('div');
  button.id = 'llm-translator-float-btn';
  button.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0014 4.93c-.3-.3-.76-.5-1.26-.5H4c-.55 0-1 .45-1 1v11.35c0 .55.45 1 1 1h8.74c.5 0 .96-.2 1.26-.5.3-.3.5-.76.5-1.26v-1.02zM8.5 8.5h5v1h-5v-1zm0 2h5v1h-5v-1zm-1 2h6v1h-6v-1z" fill="white"/>
      <path d="M21 8h-8.74c-.5 0-.96.2-1.26.5l2.54 2.51-.03.03A17.52 17.52 0 0110 18.57c.3.3.76.5 1.26.5H20c.55 0 1-.45 1-1V9c0-.55-.45-1-1-1zm-6.5 7.5h-5v-1h5v1zm1-2h-6v-1h6v1zm0-2h-6v-1h6v1z" fill="white"/>
    </svg>
  `;

  // Set initial position via style (override CSS)
  button.style.top = '50%';
  button.style.right = '20px';
  button.style.transform = 'translateY(-50%)';

  document.body.appendChild(button);

  // Make button draggable
  let isDragging = false;
  let dragStarted = false;
  let startX = 0;
  let startY = 0;
  let currentX = 0;
  let currentY = 0;

  button.addEventListener('mousedown', dragStart);
  document.addEventListener('mousemove', drag);
  document.addEventListener('mouseup', dragEnd);

  button.addEventListener('touchstart', dragStart, { passive: false });
  document.addEventListener('touchmove', drag, { passive: false });
  document.addEventListener('touchend', dragEnd);

  function dragStart(e) {
    const rect = button.getBoundingClientRect();

    if (e.type === 'touchstart') {
      startX = e.touches[0].clientX - rect.left;
      startY = e.touches[0].clientY - rect.top;
    } else {
      startX = e.clientX - rect.left;
      startY = e.clientY - rect.top;
    }

    isDragging = true;
    dragStarted = false;
    button.style.transition = 'none';
  }

  function drag(e) {
    if (!isDragging) return;

    e.preventDefault();
    dragStarted = true;

    let clientX, clientY;
    if (e.type === 'touchmove') {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    currentX = clientX - startX;
    currentY = clientY - startY;

    // Constrain to viewport
    const maxX = window.innerWidth - button.offsetWidth;
    const maxY = window.innerHeight - button.offsetHeight;

    currentX = Math.max(0, Math.min(currentX, maxX));
    currentY = Math.max(0, Math.min(currentY, maxY));

    button.style.left = currentX + 'px';
    button.style.top = currentY + 'px';
    button.style.right = 'auto';
    button.style.transform = 'none';
  }

  function dragEnd(e) {
    if (!isDragging) return;

    isDragging = false;
    button.style.transition = 'left 0.3s ease, right 0.3s ease, top 0.3s ease';

    if (dragStarted) {
      // Snap to nearest edge (left or right)
      snapToEdge();
    } else {
      // It's a click, not a drag
      toggleTranslator();
    }
  }

  function snapToEdge() {
    const windowWidth = window.innerWidth;
    const buttonCenterX = currentX + button.offsetWidth / 2;

    // Remove transform
    button.style.transform = 'none';

    if (buttonCenterX < windowWidth / 2) {
      // Snap to left
      button.style.left = '20px';
      button.style.right = 'auto';
    } else {
      // Snap to right
      button.style.left = 'auto';
      button.style.right = '20px';
    }

    // Keep vertical position
    button.style.top = currentY + 'px';
  }
}

// Toggle translator panel
function toggleTranslator() {
  if (isTranslatorOpen) {
    closeTranslator();
  } else {
    openTranslator();
  }
}

// Open translator panel
async function openTranslator() {
  if (translatorPanel) {
    // Show and animate
    const overlay = document.getElementById('translatorOverlay');
    const panel = document.getElementById('llm-translator-panel');

    overlay.classList.add('visible');
    panel.classList.add('open');
    isTranslatorOpen = true;
    return;
  }

  // Load settings first
  await loadSettings();

  // Create overlay
  const overlay = document.createElement('div');
  overlay.id = 'translatorOverlay';
  overlay.className = 'translator-overlay';
  overlay.addEventListener('click', closeTranslator);
  document.body.appendChild(overlay);

  // Create full translator panel with complete interface
  translatorPanel = document.createElement('div');
  translatorPanel.id = 'llm-translator-panel';
  translatorPanel.innerHTML = `
    <div class="translator-container">
      <div class="translator-content-wrapper">
        <!-- Header -->
        <div class="translator-header">
          <h1>LLM 翻译助手</h1>
          <button class="translator-close-btn" id="translatorCloseBtn" title="收起"></button>
        </div>

        <!-- Mode Switcher -->
        <div class="translator-mode-switcher">
          <button class="translator-mode-btn active" data-mode="conversational">口语</button>
          <button class="translator-mode-btn" data-mode="formal">书面语</button>
        </div>

        <!-- Language Selection -->
        <div class="translator-language-selector">
          <select id="translatorSourceLang" class="translator-lang-select">
            <option value="auto">自动检测</option>
            <option value="en">English</option>
            <option value="zh">中文</option>
            <option value="ja">日本語</option>
            <option value="ko">한국어</option>
            <option value="fr">Français</option>
            <option value="de">Deutsch</option>
            <option value="es">Español</option>
            <option value="ru">Русский</option>
          </select>
          <span class="translator-arrow">→</span>
          <select id="translatorTargetLang" class="translator-lang-select">
            <option value="zh">中文</option>
            <option value="en">English</option>
            <option value="ja">日本語</option>
            <option value="ko">한국어</option>
            <option value="fr">Français</option>
            <option value="de">Deutsch</option>
            <option value="es">Español</option>
            <option value="ru">Русский</option>
          </select>
        </div>

        <!-- Scene Selection (only for formal mode) -->
        <div id="translatorSceneSelector" class="translator-scene-selector hidden">
          <label>场景选择：</label>
          <div class="translator-scene-buttons">
            <button class="translator-scene-btn active" data-scene="business">商务</button>
            <button class="translator-scene-btn" data-scene="daily">日常</button>
            <button class="translator-scene-btn" data-scene="technical">技术</button>
          </div>
        </div>

        <!-- Input Area -->
        <div class="translator-input-section">
          <label for="translatorInputText">输入文本：</label>
          <textarea id="translatorInputText" placeholder="请输入或粘贴需要翻译的文本..." rows="4"></textarea>
        </div>

        <!-- Translate Button -->
        <button id="translatorTranslateBtn" class="translator-translate-btn">
          <span id="translatorBtnText">翻译</span>
          <span id="translatorBtnLoader" class="translator-loader hidden"></span>
        </button>

        <!-- Output Area -->
        <div class="translator-output-section">
          <label for="translatorOutputText">翻译结果：</label>
          <div id="translatorOutputText" class="translator-output-box">翻译结果将显示在这里...</div>
          <div id="translatorCopyNotification" class="translator-copy-notification hidden">已复制到剪贴板！</div>
        </div>

        <!-- API Settings Link -->
        <div class="translator-settings-link">
          <a href="#" id="translatorSettingsBtn">⚙️ API 设置</a>
        </div>
      </div>

      <!-- Settings Panel (hidden by default) -->
      <div id="translatorSettingsPanel" class="translator-settings-panel hidden">
        <h3>API 配置</h3>
        <div class="translator-setting-item">
          <label for="translatorApiEndpoint">API 地址：</label>
          <input type="text" id="translatorApiEndpoint" placeholder="https://api.example.com/v1/chat/completions">
        </div>
        <div class="translator-setting-item">
          <label for="translatorApiKey">API Key：</label>
          <input type="password" id="translatorApiKey" placeholder="sk-...">
        </div>
        <div class="translator-setting-item">
          <label for="translatorApiModel">模型：</label>
          <input type="text" id="translatorApiModel" placeholder="gpt-3.5-turbo">
        </div>
        <div class="translator-setting-buttons">
          <button id="translatorSaveSettings" class="translator-save-btn">保存</button>
          <button id="translatorCancelSettings" class="translator-cancel-btn">取消</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(translatorPanel);

  // Initialize event listeners
  initTranslatorEventListeners();

  // Trigger animation after a brief delay
  setTimeout(() => {
    overlay.classList.add('visible');
    translatorPanel.classList.add('open');
    isTranslatorOpen = true;
  }, 10);

  // Auto-fill selected text if any
  chrome.storage.local.get(['selectedText'], (result) => {
    if (result.selectedText) {
      document.getElementById('translatorInputText').value = result.selectedText;
    }
  });
}

// Load settings
async function loadSettings() {
  try {
    const result = await chrome.storage.local.get(['apiConfig']);
    if (result.apiConfig) {
      apiConfig = { ...apiConfig, ...result.apiConfig };
    }
  } catch (error) {
    console.error('Failed to load settings:', error);
  }
}

// Initialize event listeners
function initTranslatorEventListeners() {
  // Close handler
  document.getElementById('translatorCloseBtn').addEventListener('click', closeTranslator);

  // ESC key to close
  document.addEventListener('keydown', handleEscKey);

  // Mode switching
  document.querySelectorAll('.translator-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.translator-mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.dataset.mode;

      const sceneSelector = document.getElementById('translatorSceneSelector');
      if (currentMode === 'formal') {
        sceneSelector.classList.remove('hidden');
      } else {
        sceneSelector.classList.add('hidden');
      }
    });
  });

  // Scene switching
  document.querySelectorAll('.translator-scene-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.translator-scene-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentScene = btn.dataset.scene;
    });
  });

  // Translate button
  document.getElementById('translatorTranslateBtn').addEventListener('click', handleTranslate);

  // Enter key to translate
  document.getElementById('translatorInputText').addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
      handleTranslate();
    }
  });

  // Settings
  document.getElementById('translatorSettingsBtn').addEventListener('click', (e) => {
    e.preventDefault();
    const settingsPanel = document.getElementById('translatorSettingsPanel');
    settingsPanel.classList.remove('hidden');

    // Fill current settings
    document.getElementById('translatorApiEndpoint').value = apiConfig.endpoint || '';
    document.getElementById('translatorApiKey').value = apiConfig.apiKey || '';
    document.getElementById('translatorApiModel').value = apiConfig.model || 'gpt-3.5-turbo';
  });

  document.getElementById('translatorSaveSettings').addEventListener('click', saveSettings);

  document.getElementById('translatorCancelSettings').addEventListener('click', () => {
    document.getElementById('translatorSettingsPanel').classList.add('hidden');
  });

  // Language auto-detection
  detectLanguages();
}

// Detect and auto-swap languages
function detectLanguages() {
  const inputText = document.getElementById('translatorInputText');
  const sourceLang = document.getElementById('translatorSourceLang');
  const targetLang = document.getElementById('translatorTargetLang');

  inputText.addEventListener('input', () => {
    if (sourceLang.value === 'auto') {
      const text = inputText.value;
      const hasEnglish = /[a-zA-Z]/.test(text);
      const hasChinese = /[\u4e00-\u9fa5]/.test(text);

      if (hasEnglish && !hasChinese) {
        targetLang.value = 'zh';
      } else if (hasChinese && !hasEnglish) {
        targetLang.value = 'en';
      }
    }
  });
}

// Save settings
async function saveSettings() {
  apiConfig = {
    endpoint: document.getElementById('translatorApiEndpoint').value.trim(),
    apiKey: document.getElementById('translatorApiKey').value.trim(),
    model: document.getElementById('translatorApiModel').value.trim() || 'gpt-3.5-turbo'
  };

  try {
    await chrome.storage.local.set({ apiConfig });
    document.getElementById('translatorSettingsPanel').classList.add('hidden');
    showNotification('设置已保存');
  } catch (error) {
    console.error('Failed to save settings:', error);
    alert('保存失败，请重试');
  }
}

// Handle translation
async function handleTranslate() {
  const inputText = document.getElementById('translatorInputText').value.trim();
  const outputText = document.getElementById('translatorOutputText');
  const btnText = document.getElementById('translatorBtnText');
  const btnLoader = document.getElementById('translatorBtnLoader');
  const translateBtn = document.getElementById('translatorTranslateBtn');

  if (!inputText) {
    alert('请输入要翻译的文本');
    return;
  }

  if (!apiConfig.endpoint || !apiConfig.apiKey) {
    alert('请先配置 API 设置');
    document.getElementById('translatorSettingsPanel').classList.remove('hidden');
    return;
  }

  // Show loading state
  translateBtn.disabled = true;
  btnText.textContent = '翻译中...';
  btnLoader.classList.remove('hidden');
  outputText.textContent = '正在翻译...';

  try {
    const translation = await translate(inputText);
    outputText.textContent = translation;
    outputText.classList.add('has-content');

    // Auto copy to clipboard
    await copyToClipboard(translation);
    showNotification('已复制到剪贴板！');
  } catch (error) {
    console.error('Translation error:', error);
    outputText.textContent = `翻译失败: ${error.message}`;
  } finally {
    // Reset button state
    translateBtn.disabled = false;
    btnText.textContent = '翻译';
    btnLoader.classList.add('hidden');
  }
}

// Translate function
async function translate(text) {
  const sourceLang = document.getElementById('translatorSourceLang').value;
  const targetLang = document.getElementById('translatorTargetLang').value;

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
  const notification = document.getElementById('translatorCopyNotification');
  notification.textContent = message;
  notification.classList.remove('hidden');

  setTimeout(() => {
    notification.classList.add('hidden');
  }, 2000);
}

// Close translator panel
function closeTranslator() {
  if (translatorPanel) {
    const overlay = document.getElementById('translatorOverlay');
    const panel = document.getElementById('llm-translator-panel');

    overlay.classList.remove('visible');
    panel.classList.remove('open');
    isTranslatorOpen = false;

    // Remove ESC key listener
    document.removeEventListener('keydown', handleEscKey);
  }
}

// Handle ESC key
function handleEscKey(e) {
  if (e.key === 'Escape' && isTranslatorOpen) {
    closeTranslator();
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', createFloatingButton);
} else {
  createFloatingButton();
}

// Handle selection translation
document.addEventListener('mouseup', handleTextSelection);

function handleTextSelection(e) {
  const selection = window.getSelection();
  const selectedText = selection.toString().trim();

  if (selectedText && selectedText.length > 0 && selectedText.length < 500) {
    chrome.storage.local.set({ selectedText });
  }
}

// Listen for messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getSelectedText') {
    const selection = window.getSelection();
    sendResponse({ text: selection.toString().trim() });
  } else if (request.action === 'toggleTranslator') {
    // Toggle translator when extension icon is clicked
    toggleTranslator();
  }
});
