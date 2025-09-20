/**
 * Wallet API Client
 * เชื่อมต่อกับ Backend API v2
 */
class WalletAPI {
    constructor() {
        this.baseURL = window.location.origin; // Use same domain and port as frontend
        this.timeout = 10000; // 10 seconds
        this.accessToken = localStorage.getItem('access_token');
        this.refreshToken = localStorage.getItem('refresh_token');
        this.isAuthenticated = false;
    }

    /**
     * Session monitoring and management
     */
    async checkSessionStatus() {
        try {
            const response = await this.request('/api/session/status');
            if (response.success) {
                return response.data;
            }
            return null;
        } catch (error) {
            console.warn('Session status check failed:', error);
            return null;
        }
    }

    async getSessionInfo() {
        try {
            const response = await this.request('/api/session/info');
            if (response.success) {
                return response.data;
            }
            return null;
        } catch (error) {
            console.warn('Session info fetch failed:', error);
            return null;
        }
    }

    async recordActivity(action, details = null) {
        try {
            const response = await this.request('/api/session/activity', {
                method: 'POST',
                body: JSON.stringify({ action, details })
            });
            if (response.success) {
                console.log(`📊 Activity recorded: ${action}`);
                return true;
            }
            return false;
        } catch (error) {
            console.warn('Failed to record activity:', error);
            return false;
        }
    }

    /**
     * Auto session monitoring setup
     */
    setupSessionMonitoring() {
        // Check session status every 5 minutes
        setInterval(async () => {
            if (this.isAuthenticated) {
                const status = await this.checkSessionStatus();
                if (status) {
                    const timeRemaining = status.time_remaining_hours;
                    
                    // Warn if session expires within 1 hour
                    if (timeRemaining <= 1 && timeRemaining > 0) {
                        console.warn(`⚠️ Session expires in ${Math.round(timeRemaining * 60)} minutes`);
                        this.notifySessionExpiring(timeRemaining);
                    }
                    
                    // Auto-refresh if expired
                    if (status.is_expired) {
                        console.warn('🔄 Session expired, attempting refresh...');
                        await this.refreshAccessToken();
                    }
                }
            }
        }, 5 * 60 * 1000); // 5 minutes

        // Record activity on page visibility change
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && this.isAuthenticated) {
                this.recordActivity('page_focus');
            }
        });

        // Record activity on window focus
        window.addEventListener('focus', () => {
            if (this.isAuthenticated) {
                this.recordActivity('window_focus');
            }
        });
    }

    notifySessionExpiring(hours) {
        // Could show a notification or modal
        // For now, just console log
        console.log(`🔔 Session expiring notification: ${Math.round(hours * 60)} minutes remaining`);
    }

    /**
     * Make API request with error handling and auto-authentication
     */
    async request(endpoint, options = {}) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            // Add authentication header if token exists
            const headers = {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                ...options.headers
            };

            if (this.accessToken) {
                headers['Authorization'] = `Bearer ${this.accessToken}`;
            }

            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'GET',
                headers,
                signal: controller.signal,
                ...options
            });

            clearTimeout(timeoutId);

            // Handle authentication errors
            if (response.status === 401) {
                console.warn('Authentication required, attempting token refresh...');
                const refreshed = await this.refreshAccessToken();
                
                if (refreshed) {
                    // Retry the request with new token
                    headers['Authorization'] = `Bearer ${this.accessToken}`;
                    const retryResponse = await fetch(`${this.baseURL}${endpoint}`, {
                        method: options.method || 'GET',
                        headers,
                        signal: controller.signal,
                        ...options
                    });
                    
                    if (retryResponse.ok) {
                        const data = await retryResponse.json();
                        return data;
                    }
                }
                
                throw new Error('Authentication failed');
            }

            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'API request failed');
            }

            return data;
        } catch (error) {
            clearTimeout(timeoutId);
            
            if (error.name === 'AbortError') {
                console.warn('Request timeout:', endpoint);
                throw new Error('Request timeout');
            }
            
            console.error('API Error:', error);
            throw error;
        }
    }

    /**
     * Enhanced authentication with session tracking
     */
    async authenticateWithTelegramEnhanced(initData) {
        try {
            // Record authentication attempt
            console.log('🔐 Starting enhanced Telegram authentication...');
            
            const response = await fetch(`${this.baseURL}/auth/telegram/webapp/verify`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Telegram-Init-Data': initData
                }
            });

            if (!response.ok) {
                throw new Error(`Authentication failed: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.success) {
                // Store tokens
                this.accessToken = data.data.access_token;
                this.refreshToken = data.data.refresh_token;
                this.isAuthenticated = true;
                
                localStorage.setItem('access_token', this.accessToken);
                localStorage.setItem('refresh_token', this.refreshToken);
                
                // Record successful authentication
                await this.recordActivity('authentication_success', { 
                    method: 'telegram_webapp',
                    timestamp: new Date().toISOString()
                });
                
                // Setup session monitoring
                this.setupSessionMonitoring();
                
                console.log('✅ Enhanced authentication successful');
                return { success: true, user: data.data.user };
            } else {
                throw new Error(data.error || 'Authentication failed');
            }
            
        } catch (error) {
            console.error('❌ Enhanced authentication failed:', error);
            await this.recordActivity('authentication_failed', {
                error: error.message,
                timestamp: new Date().toISOString()
            });
            return { success: false, error: error.message };
        }
    }

    /**
     * Validation APIs
     */
    async validateTelegramUserId(userId, context = 'frontend_validation') {
        try {
            const response = await this.request('/api/validate/telegram-user-id', {
                method: 'POST',
                body: JSON.stringify({ user_id: userId, context })
            });
            return response;
        } catch (error) {
            console.warn('Failed to validate Telegram User ID:', error);
            return { success: false, error: error.message };
        }
    }

    async validateUserData(userData) {
        try {
            const response = await this.request('/api/validate/user-data', {
                method: 'POST',
                body: JSON.stringify(userData)
            });
            return response;
        } catch (error) {
            console.warn('Failed to validate user data:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get wallet balance
     */
    async getWalletBalance() {
        return await this.request('/api/wallet/balance');
    }

    /**
     * Get wallet assets
     */
    async getWalletAssets() {
        return await this.request('/api/wallet/assets');
    }

    /**
     * Get market data (enhanced)
     */
    async getMarketData(category = 'trending') {
        return await this.request(`/api/market/data?category=${category}`);
    }

    /**
     * Get transaction history
     */
    async getTransactionHistory(options = {}) {
        const params = new URLSearchParams();
        
        if (options.limit) params.append('limit', options.limit);
        if (options.offset) params.append('offset', options.offset);
        if (options.type) params.append('type', options.type);
        
        const queryString = params.toString();
        const endpoint = `/api/transactions${queryString ? '?' + queryString : ''}`;
        
        return await this.request(endpoint);
    }

    /**
     * Get user profile
     */
    async getUserProfile() {
        return await this.request('/api/user/profile');
    }

    // ===== NEW MARKET & PERPETUALS API METHODS =====

    /**
     * Get real-time crypto prices
     */
    async getCryptoPrices() {
        return await this.request('/api/market/prices');
    }

    /**
     * Get chart data for symbol
     */
    async getChartData(symbol, timeframe = '1h', limit = 24) {
        return await this.request(`/api/market/charts/${symbol}?timeframe=${timeframe}&limit=${limit}`);
    }

    /**
     * Get perpetual positions
     */
    async getPerpetualPositions() {
        return await this.request('/api/perpetuals/positions');
    }

    /**
     * Open perpetual position
     */
    async openPerpetualPosition(symbol, side, amount, leverage, price) {
        return await this.request('/api/perpetuals/open', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                symbol,
                side,
                amount,
                leverage,
                price
            })
        });
    }

    /**
     * Close perpetual position
     */
    async closePerpetualPosition(positionId) {
        return await this.request('/api/perpetuals/close', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                position_id: positionId
            })
        });
    }

    /**
     * Get price for specific symbol
     */
    async getPrice(symbol) {
        const prices = await this.getCryptoPrices();
        return prices.data[symbol] || null;
    }

    /**
     * Authenticate with Telegram WebApp
     */
    async authenticateWithTelegram() {
        try {
            // Get Telegram init data
            const initData = window.Telegram?.WebApp?.initData || 'demo_init_data';
            
            const response = await fetch(`${this.baseURL}/auth/telegram/webapp/verify`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Telegram-Init-Data': initData
                },
                body: JSON.stringify({ init_data: initData })
            });

            if (!response.ok) {
                throw new Error('Authentication failed');
            }

            const result = await response.json();
            
            if (result.success) {
                // Store tokens
                this.accessToken = result.data.access_token;
                this.refreshToken = result.data.refresh_token;
                
                localStorage.setItem('access_token', this.accessToken);
                localStorage.setItem('refresh_token', this.refreshToken);
                
                this.isAuthenticated = true;
                
                console.log('✅ Authentication successful');
                return result.data.user;
            }
            
            throw new Error('Authentication failed');
            
        } catch (error) {
            console.error('Authentication error:', error);
            throw error;
        }
    }

    /**
     * Refresh access token
     */
    async refreshAccessToken() {
        try {
            if (!this.refreshToken) {
                return false;
            }

            const response = await fetch(`${this.baseURL}/auth/refresh`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    refresh_token: this.refreshToken 
                })
            });

            if (!response.ok) {
                return false;
            }

            const result = await response.json();
            
            if (result.success) {
                this.accessToken = result.data.access_token;
                localStorage.setItem('access_token', this.accessToken);
                return true;
            }
            
            return false;
            
        } catch (error) {
            console.error('Token refresh error:', error);
            return false;
        }
    }

    /**
     * Logout user
     */
    async logout() {
        try {
            if (this.refreshToken) {
                await fetch(`${this.baseURL}/auth/logout`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        refresh_token: this.refreshToken
                    })
                });
            }
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            // Clear tokens regardless of server response
            this.accessToken = null;
            this.refreshToken = null;
            this.isAuthenticated = false;
            
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            
            console.log('✅ Logged out successfully');
        }
    }

    /**
     * Check if user is authenticated
     */
    checkAuthentication() {
        return this.isAuthenticated && this.accessToken;
    }

    /**
     * Format currency amount
     */
    formatCurrency(amount, currency = 'THB') {
        if (currency === 'THB') {
            return new Intl.NumberFormat('th-TH', {
                style: 'currency',
                currency: 'THB'
            }).format(amount);
        }
        
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency
        }).format(amount);
    }

    /**
     * Format percentage
     */
    formatPercentage(value) {
        const sign = value >= 0 ? '+' : '';
        return `${sign}${value.toFixed(2)}%`;
    }

    /**
     * Format date
     */
    formatDate(dateString) {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }

    /**
     * Format large numbers (K, M, B)
     */
    formatLargeNumber(num) {
        if (num >= 1e9) {
            return (num / 1e9).toFixed(1) + 'B';
        } else if (num >= 1e6) {
            return (num / 1e6).toFixed(1) + 'M';
        } else if (num >= 1e3) {
            return (num / 1e3).toFixed(1) + 'K';
        }
        return num.toString();
    }

    /**
     * Get formatted price change
     */
    getFormattedPriceChange(changePercentage) {
        const isPositive = changePercentage >= 0;
        const prefix = isPositive ? '+' : '';
        return `${prefix}${changePercentage.toFixed(2)}%`;
    }
}

/**
 * Telegram WebApp API Client
 */
class TelegramAPI {
    constructor() {
        this.webApp = window.Telegram?.WebApp;
        this.isAvailable = !!this.webApp;
    }

    /**
     * Initialize Telegram WebApp
     */
    init() {
        if (!this.isAvailable) {
            console.warn('Telegram WebApp not available');
            return;
        }

        this.webApp.ready();
        this.webApp.expand();
    }

    /**
     * Get user data from Telegram
     */
    getUserData() {
        if (!this.isAvailable) {
            return {
                id: 123456789,
                first_name: 'Test',
                last_name: 'User',
                username: 'test_user'
            };
        }

        return this.webApp.initDataUnsafe?.user;
    }

    /**
     * Get color scheme
     */
    getColorScheme() {
        if (!this.isAvailable) return 'dark';
        return this.webApp.colorScheme;
    }

    /**
     * Show/hide back button
     */
    showBackButton() {
        if (this.isAvailable) {
            this.webApp.BackButton.show();
        }
    }

    hideBackButton() {
        if (this.isAvailable) {
            this.webApp.BackButton.hide();
        }
    }

    /**
     * Haptic feedback
     */
    hapticFeedback(type = 'impact') {
        if (!this.isAvailable) return;
        
        if (type === 'impact') {
            this.webApp.HapticFeedback.impactOccurred('medium');
        } else if (type === 'selection') {
            this.webApp.HapticFeedback.selectionChanged();
        }
    }

    /**
     * Close WebApp
     */
    close() {
        if (this.isAvailable) {
            this.webApp.close();
        }
    }
}

// Initialize global APIs
window.walletAPI = new WalletAPI();
window.telegramAPI = new TelegramAPI();

// Initialize Telegram WebApp
if (window.telegramAPI.isAvailable) {
    window.telegramAPI.init();
}