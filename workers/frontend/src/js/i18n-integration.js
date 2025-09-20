/**
 * i18n Integration for DOGLC Digital Wallet
 * Handles initialization and UI integration
 */

let i18nManager = null;

// Initialize i18n when page loads
document.addEventListener('DOMContentLoaded', () => {
    initializeI18n();
});

function initializeI18n() {
    if (typeof I18nManager === 'undefined') {
        console.warn('I18n system not available');
        return;
    }
    
    i18nManager = new I18nManager();
    i18nManager.init();
    
    // Setup language selector
    setupLanguageSelector();
    
    console.log('🌐 i18n integration initialized');
}

function setupLanguageSelector() {
    // Create language button HTML for header
    const headerActions = document.querySelector('.header-actions');
    if (headerActions && !document.getElementById('language-btn')) {
        const languageBtn = document.createElement('button');
        languageBtn.className = 'icon-button language-selector';
        languageBtn.id = 'language-btn';
        languageBtn.title = 'Change Language';
        languageBtn.innerHTML = `
            <i class="fas fa-globe"></i>
            <span class="lang-code">EN</span>
        `;
        
        // Insert before first button
        headerActions.insertBefore(languageBtn, headerActions.firstChild);
    }
    
    const languageBtn = document.getElementById('language-btn');
    if (!languageBtn || !i18nManager) return;
    
    // Create language dropdown
    const dropdown = document.createElement('div');
    dropdown.className = 'language-dropdown';
    dropdown.id = 'language-dropdown';
    
    const languages = i18nManager.getSupportedLanguages();
    const flagMap = {
        'en': '🇺🇸', 'th': '🇹🇭', 'zh': '🇨🇳', 'km': '🇰🇭',
        'ko': '🇰🇷', 'id': '🇮🇩', 'ja': '🇯🇵', 'vi': '🇻🇳'
    };
    
    languages.forEach(lang => {
        const option = document.createElement('button');
        option.className = 'language-option';
        option.dataset.lang = lang.code;
        
        if (lang.code === i18nManager.getCurrentLanguage()) {
            option.classList.add('active');
        }
        
        option.innerHTML = `
            <span class="flag">${flagMap[lang.code] || '🌍'}</span>
            <div class="lang-info">
                <div class="lang-name">${lang.name}</div>
                <div class="lang-native">${lang.nativeName}</div>
            </div>
        `;
        
        option.addEventListener('click', () => {
            changeLanguage(lang.code);
        });
        
        dropdown.appendChild(option);
    });
    
    languageBtn.parentNode.appendChild(dropdown);
    
    // Toggle dropdown
    languageBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('show');
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        dropdown.classList.remove('show');
    });
    
    // Update language code display
    updateLanguageDisplay();
}

function changeLanguage(langCode) {
    if (!i18nManager) return;
    
    i18nManager.setLanguage(langCode);
    updateLanguageDisplay();
    
    // Update active language option
    document.querySelectorAll('.language-option').forEach(option => {
        option.classList.toggle('active', option.dataset.lang === langCode);
    });
    
    // Close dropdown
    const dropdown = document.getElementById('language-dropdown');
    if (dropdown) dropdown.classList.remove('show');
    
    // Show success toast (if available)
    const langName = i18nManager.getSupportedLanguages().find(l => l.code === langCode)?.name || langCode;
    console.log(`🌐 Language changed to ${langName}`);
    
    // Try to show toast if available
    if (typeof window.showToast === 'function') {
        window.showToast(`Language changed to ${langName}`, 'success');
    }
}

function updateLanguageDisplay() {
    const langCodeSpan = document.querySelector('.lang-code');
    if (langCodeSpan && i18nManager) {
        langCodeSpan.textContent = i18nManager.getCurrentLanguage().toUpperCase();
    }
}

// Export for global use
window.i18nManager = i18nManager;
window.changeLanguage = changeLanguage;