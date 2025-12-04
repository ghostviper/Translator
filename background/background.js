// Background service worker for LLM Translator extension

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('LLM Translator installed successfully');

    // Set default configuration
    chrome.storage.local.set({
      apiConfig: {
        endpoint: '',
        apiKey: '',
        model: 'gpt-3.5-turbo'
      }
    });

    // Open options page on first install
    chrome.runtime.openOptionsPage();
  } else if (details.reason === 'update') {
    console.log('LLM Translator updated to version', chrome.runtime.getManifest().version);
  }
});

// Listen for extension icon click
chrome.action.onClicked.addListener((tab) => {
  // Send message to content script to toggle translator
  chrome.tabs.sendMessage(tab.id, { action: 'toggleTranslator' });
});

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'translate') {
    // Handle translation request
    handleTranslation(request.data)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep message channel open for async response
  }
});

// Handle translation
async function handleTranslation(data) {
  const { text, sourceLang, targetLang, mode, scene } = data;

  // Get API configuration
  const config = await chrome.storage.local.get(['apiConfig']);
  const apiConfig = config.apiConfig || {};

  if (!apiConfig.endpoint || !apiConfig.apiKey) {
    throw new Error('API configuration is missing. Please configure in settings.');
  }

  // Build prompt based on mode and scene
  const prompt = buildTranslationPrompt(text, sourceLang, targetLang, mode, scene);

  // Call LLM API
  const response = await fetch(apiConfig.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiConfig.apiKey}`
    },
    body: JSON.stringify({
      model: apiConfig.model || 'gpt-3.5-turbo',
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
      temperature: 0.3,
      max_tokens: 2000
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `API request failed: ${response.status}`);
  }

  const result = await response.json();
  return result.choices[0].message.content.trim();
}

// Build translation prompt
function buildTranslationPrompt(text, sourceLang, targetLang, mode, scene) {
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

  if (mode === 'conversational') {
    return `Translate the following text from ${sourceLangName} to ${targetLangName}. Use a conversational, natural speaking style:\n\n${text}`;
  } else {
    // Formal mode
    const sceneMap = {
      'business': 'business/professional',
      'daily': 'daily/casual',
      'technical': 'technical/specialized'
    };
    const sceneStyle = sceneMap[scene] || 'formal';

    return `Translate the following text from ${sourceLangName} to ${targetLangName}. Use a formal, written style appropriate for ${sceneStyle} context:\n\n${text}`;
  }
}

// Handle keyboard shortcuts (optional)
chrome.commands.onCommand.addListener((command) => {
  if (command === 'open-translator') {
    chrome.action.openPopup();
  }
});

// Keep service worker alive (if needed)
chrome.runtime.onStartup.addListener(() => {
  console.log('LLM Translator service worker started');
});

// Context menu for quick translation (optional feature)
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'translate-selection',
    title: '翻译选中文本',
    contexts: ['selection']
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'translate-selection') {
    // Store selected text and open popup
    chrome.storage.local.set({ selectedText: info.selectionText });
    chrome.action.openPopup();
  }
});
