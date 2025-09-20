/**
 * Cryptocurrency Icons Mapping
 * Maps coin symbols/names to CSS classes
 */

const CRYPTO_ICON_MAP = {
    // Bitcoin
    'btc': 'btc', 'bitcoin': 'btc', 'xbt': 'btc',
    
    // Ethereum 
    'eth': 'eth', 'ethereum': 'eth',
    
    // Stablecoins
    'usdt': 'usdt', 'tether': 'usdt',
    'usdc': 'usdt', // Use USDT style for USDC
    'dai': 'usdt', // Use USDT style for DAI
    'busd': 'usdt', // Use USDT style for BUSD
    
    // Binance
    'bnb': 'bnb', 'binance coin': 'bnb', 'binance': 'bnb',
    
    // Major Altcoins
    'ada': 'ada', 'cardano': 'ada',
    'sol': 'sol', 'solana': 'sol',
    'doge': 'doge', 'dogecoin': 'doge',
    'matic': 'matic', 'polygon': 'matic',
    'avax': 'avax', 'avalanche': 'avax',
    'dot': 'dot', 'polkadot': 'dot',
    'uni': 'uni', 'uniswap': 'uni',
    'link': 'link', 'chainlink': 'link',
    'ltc': 'ltc', 'litecoin': 'ltc',
    'bch': 'bch', 'bitcoin cash': 'bch',
    'xlm': 'xlm', 'stellar': 'xlm',
    'vet': 'vet', 'vechain': 'vet',
    'trx': 'trx', 'tron': 'trx',
    'eos': 'eos',
    'xrp': 'xrp', 'ripple': 'xrp',
    'etc': 'etc', 'ethereum classic': 'etc',
    
    // Additional popular coins
    'atom': 'uni', // Use UNI style as fallback
    'algo': 'uni', // Use UNI style as fallback
    'luna': 'uni', // Use UNI style as fallback
    'near': 'uni', // Use UNI style as fallback
    'icp': 'uni', // Use UNI style as fallback
    'ftm': 'uni', // Use UNI style as fallback
    'hbar': 'uni', // Use UNI style as fallback
    'egld': 'uni', // Use UNI style as fallback
    'theta': 'uni', // Use UNI style as fallback
    'xtz': 'uni', // Use UNI style as fallback
};

/**
 * Get crypto icon class for a symbol or name
 * @param {string} symbol - Cryptocurrency symbol or name
 * @returns {string} CSS class name for the crypto icon
 */
function getCryptoIcon(symbol) {
    if (!symbol) return 'uni'; // Default fallback
    
    const key = symbol.toLowerCase().trim();
    return CRYPTO_ICON_MAP[key] || 'uni'; // Use UNI as default fallback
}

/**
 * Apply crypto icons to assets array
 * @param {Array} assets - Array of asset objects
 * @returns {Array} Assets with icon property added
 */
function applyCryptoIcons(assets) {
    if (!Array.isArray(assets)) return assets;
    
    return assets.map(asset => ({
        ...asset,
        icon: asset.icon || getCryptoIcon(asset.symbol || asset.id)
    }));
}

// Export for global use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CRYPTO_ICON_MAP, getCryptoIcon, applyCryptoIcons };
} else {
    window.CRYPTO_ICON_MAP = CRYPTO_ICON_MAP;
    window.getCryptoIcon = getCryptoIcon;
    window.applyCryptoIcons = applyCryptoIcons;
}