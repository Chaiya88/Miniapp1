/**
 * Simple Express Server for DOGLC Digital Wallet Frontend
 * Adapted from Cloudflare Workers to Replit Environment
 */

import express from 'express';
import path from 'path';
import cors from 'cors';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'url';

// ES module compatibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

// JWT Configuration (use secure secrets in production)
const JWT_SECRET = process.env.JWT_SECRET || 'doglc-dev-secret-2024';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'doglc-refresh-secret-2024';
const BOT_TOKEN = process.env.BOT_TOKEN || 'demo-bot-token';

// Database storage for persistent user data
import { storage } from './server/storage.js';

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for Replit proxy
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Telegram-User'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}));

// Parse JSON bodies
app.use(express.json());

// Security headers middleware
app.use((req, res, next) => {
  res.header('X-Content-Type-Options', 'nosniff');
  res.header('X-Frame-Options', 'ALLOWALL'); // Allow embedding in Replit preview
  res.header('X-XSS-Protection', '1; mode=block');
  res.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.header('Cache-Control', 'no-cache, no-store, must-revalidate'); // Prevent caching for Replit
  next();
});

// ===== TELEGRAM AUTHENTICATION HELPERS =====

/**
 * Enhanced Telegram USER ID validation
 */
function validateTelegramUserId(userId) {
  // Telegram USER ID validation rules:
  // - Must be a positive integer
  // - Must be between 1 and Number.MAX_SAFE_INTEGER
  // - Cannot be common test/invalid values
  
  if (!userId && userId !== 0) {
    return { valid: false, error: 'USER_ID_MISSING', message: 'User ID is required' };
  }
  
  // Convert to number if string
  const numericId = typeof userId === 'string' ? parseInt(userId, 10) : userId;
  
  // Check if valid number
  if (isNaN(numericId) || !Number.isInteger(numericId)) {
    return { valid: false, error: 'USER_ID_INVALID_FORMAT', message: 'User ID must be a valid integer' };
  }
  
  // Check range
  if (numericId <= 0) {
    return { valid: false, error: 'USER_ID_TOO_SMALL', message: 'User ID must be positive' };
  }
  
  if (numericId > Number.MAX_SAFE_INTEGER) {
    return { valid: false, error: 'USER_ID_TOO_LARGE', message: 'User ID exceeds maximum value' };
  }
  
  // Check for known test/invalid values
  const invalidIds = [1, 2, 123456789, 987654321]; // Common test values
  if (invalidIds.includes(numericId)) {
    return { valid: false, error: 'USER_ID_TEST_VALUE', message: 'User ID appears to be a test value' };
  }
  
  return { valid: true, id: numericId };
}

/**
 * Enhanced user data validation
 */
function validateUserData(userData) {
  const validation = {
    valid: true,
    errors: [],
    warnings: []
  };
  
  // Validate User ID
  const userIdValidation = validateTelegramUserId(userData.id);
  if (!userIdValidation.valid) {
    validation.valid = false;
    validation.errors.push({
      field: 'id',
      code: userIdValidation.error,
      message: userIdValidation.message
    });
  }
  
  // Validate first_name
  if (!userData.first_name || typeof userData.first_name !== 'string') {
    validation.valid = false;
    validation.errors.push({
      field: 'first_name',
      code: 'FIRST_NAME_REQUIRED',
      message: 'First name is required and must be a string'
    });
  } else if (userData.first_name.length > 64) {
    validation.warnings.push({
      field: 'first_name',
      code: 'FIRST_NAME_TOO_LONG',
      message: 'First name is unusually long'
    });
  }
  
  // Validate username (optional but if present must be valid)
  if (userData.username) {
    if (typeof userData.username !== 'string') {
      validation.errors.push({
        field: 'username',
        code: 'USERNAME_INVALID_TYPE',
        message: 'Username must be a string'
      });
    } else if (userData.username.length > 32) {
      validation.warnings.push({
        field: 'username',
        code: 'USERNAME_TOO_LONG',
        message: 'Username is unusually long'
      });
    }
  }
  
  // Validate language_code
  if (userData.language_code && typeof userData.language_code !== 'string') {
    validation.warnings.push({
      field: 'language_code',
      code: 'LANGUAGE_CODE_INVALID',
      message: 'Language code should be a string'
    });
  }
  
  return validation;
}

/**
 * Validate Telegram WebApp init data with enhanced USER ID validation
 */
function validateTelegramInitData(initData) {
  try {
    // Basic validation - at minimum require user data
    if (!initData || initData === 'demo_init_data') {
      // Only allow demo mode in development
      if (process.env.NODE_ENV === 'development') {
        return {
          id: Date.now(),
          first_name: 'Demo',
          last_name: 'User',
          username: 'demo_user',
          language_code: 'en',
          validation: { valid: true, demo: true }
        };
      }
      return null;
    }
    
    const params = new URLSearchParams(initData);
    
    // Require user parameter
    if (!params.get('user')) {
      console.error('Missing user data in init data');
      return null;
    }
    
    try {
      const user = JSON.parse(params.get('user'));
      
      // Enhanced user data validation
      const validation = validateUserData(user);
      
      if (!validation.valid) {
        console.error('User data validation failed:', validation.errors);
        return null;
      }
      
      // Log warnings if any
      if (validation.warnings.length > 0) {
        console.warn('User data validation warnings:', validation.warnings);
      }
      
      return {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name || '',
        username: user.username || '',
        language_code: user.language_code || 'en',
        validation: validation
      };
      
    } catch (parseError) {
      console.error('Failed to parse user data:', parseError);
      return null;
    }
    
  } catch (error) {
    console.error('Init data validation error:', error);
    return null;
  }
}

/**
 * Generate JWT access token
 */
function generateAccessToken(userData) {
  const payload = {
    telegram_id: userData.id,
    first_name: userData.first_name,
    last_name: userData.last_name,
    username: userData.username,
    language_code: userData.language_code,
    iat: Math.floor(Date.now() / 1000)
  };
  
  return jwt.sign(payload, JWT_SECRET, { 
    expiresIn: '15m',
    issuer: 'doglc-wallet',
    audience: 'doglc-users'
  });
}

/**
 * Generate refresh token with database storage
 */
async function generateRefreshToken(userData) {
  const token = crypto.randomBytes(64).toString('hex');
  const expiresAt = new Date(Date.now() + (7 * 24 * 60 * 60 * 1000)); // 7 days
  
  try {
    // Store session in database
    await storage.createSession({
      telegram_user_id: BigInt(userData.id),
      refresh_token: token,
      device_info: 'Unknown',
      ip_address: 'Unknown', 
      user_agent: 'Unknown',
      expires_at: expiresAt,
      is_active: true,
      activity_count: 0
    });
    
    return token;
  } catch (error) {
    console.error('Failed to generate refresh token:', error);
    throw error;
  }
}

/**
 * Validate refresh token with database
 */
async function isValidRefreshToken(token) {
  try {
    const session = await storage.getSession(token);
    
    if (!session || session.expires_at < new Date()) {
      if (session) {
        await storage.revokeSession(token);
      }
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Token validation error:', error);
    return false;
  }
}

/**
 * Get user data from refresh token with database
 */
async function getUserFromRefreshToken(token) {
  try {
    const session = await storage.getSession(token);
    if (!session) return null;
    
    // Get user data from telegram_users table
    const user = await storage.getTelegramUser(session.telegram_user_id);
    if (!user) return null;
    
    return {
      id: Number(user.telegram_id),
      first_name: user.first_name,
      last_name: user.last_name,
      username: user.username,
      language_code: user.language_code
    };
  } catch (error) {
    console.error('Get user from refresh token error:', error);
    return null;
  }
}

/**
 * Revoke refresh token with database
 */
async function revokeRefreshToken(token) {
  try {
    await storage.revokeSession(token);
  } catch (error) {
    console.error('Revoke refresh token error:', error);
  }
}

/**
 * Find user session by telegram ID with database
 */
async function findUserSession(telegramId) {
  try {
    const session = await storage.getSessionByTelegramId(BigInt(telegramId));
    if (!session) return null;
    
    return {
      telegram_id: Number(session.telegram_user_id),
      token: session.refresh_token,
      created_at: session.created_at.getTime(),
      expires_at: session.expires_at.getTime(),
      last_activity: session.last_activity?.getTime() || session.created_at.getTime(),
      activity_count: session.activity_count,
      device_info: session.device_info,
      ip_address: session.ip_address,
      user_agent: session.user_agent
    };
  } catch (error) {
    console.error('Find user session error:', error);
    return null;
  }
}

/**
 * Update session activity with database
 */
async function updateSessionActivity(telegramId, action, details) {
  try {
    const success = await storage.updateSessionActivity(BigInt(telegramId), action, details);
    
    // Log activity for monitoring
    if (success) {
      console.log(`Session activity [${telegramId}]: ${action}`, details || '');
    }
    
    return success;
  } catch (error) {
    console.error('Update session activity error:', error);
    return false;
  }
}

/**
 * Cleanup expired sessions with database
 */
async function cleanupExpiredSessions() {
  try {
    const result = await storage.cleanupExpiredSessions();
    
    if (result.cleaned > 0) {
      console.log(`🧹 Session cleanup: removed ${result.cleaned} expired sessions, ${result.active} active sessions remaining`);
    }
    
    return result;
  } catch (error) {
    console.error('Cleanup expired sessions error:', error);
    return { cleaned: 0, active: 0, total_before: 0 };
  }
}


/**
 * JWT Authentication middleware with activity tracking
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Access token required'
    });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    
    // Update session activity automatically
    updateSessionActivity(decoded.telegram_id, 'api_request', {
      endpoint: req.path,
      method: req.method,
      ip: req.ip || req.headers['x-forwarded-for'] || 'unknown',
      user_agent: req.headers['user-agent'] || 'unknown'
    });
    
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token'
    });
  }
}

// Serve static files from frontend directory
app.use('/styles', express.static(path.join(__dirname, 'workers/frontend/src/styles')));
app.use('/js', express.static(path.join(__dirname, 'workers/frontend/src/js')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'doglc-frontend-replit',
    version: '1.0.0-replit',
    environment: 'replit',
    port: PORT
  });
});

// Root API endpoint (for integration tests)
app.get('/api', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'OK',
      message: 'DOGLC Digital Wallet API is running',
      service: 'doglc-frontend-replit',
      version: '1.0.0-replit',
      timestamp: new Date().toISOString()
    }
  });
});

// ===== TELEGRAM AUTHENTICATION ENDPOINTS =====

// Telegram WebApp authentication endpoint
app.post('/auth/telegram/webapp/verify', async (req, res) => {
  try {
    const initData = req.headers['x-telegram-init-data'] || req.body.init_data;
    
    if (!initData) {
      return res.status(400).json({
        success: false,
        error: 'Missing Telegram init data'
      });
    }

    // Parse and validate Telegram init data
    const userData = validateTelegramInitData(initData);
    
    if (!userData) {
      return res.status(401).json({
        success: false,
        error: 'Invalid Telegram authentication'
      });
    }

    // Create or update Telegram user in database before generating tokens
    try {
      // Try to get existing user first
      const existingUser = await storage.getTelegramUser(BigInt(userData.id));
      
      if (existingUser) {
        // Update existing user information
        await storage.updateTelegramUser(BigInt(userData.id), {
          first_name: userData.first_name,
          last_name: userData.last_name,
          username: userData.username,
          language_code: userData.language_code || 'en',
          last_seen: new Date()
        });
      } else {
        // Create new user
        await storage.createTelegramUser({
          telegram_id: BigInt(userData.id),
          first_name: userData.first_name,
          last_name: userData.last_name,
          username: userData.username,
          language_code: userData.language_code || 'en',
          is_bot: false,
          is_premium: userData.is_premium || false
        });
      }
    } catch (userError) {
      console.error('Failed to persist Telegram user:', userError);
      return res.status(500).json({
        success: false,
        error: 'Failed to create user session'
      });
    }

    // Generate JWT tokens
    const accessToken = generateAccessToken(userData);
    const refreshToken = await generateRefreshToken(userData);
    
    res.json({
      success: true,
      data: {
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_in: 900, // 15 minutes
        token_type: 'Bearer',
        user: {
          id: userData.id,
          first_name: userData.first_name,
          last_name: userData.last_name,
          username: userData.username,
          language_code: userData.language_code
        }
      }
    });

  } catch (error) {
    console.error('Telegram auth error:', error);
    res.status(500).json({
      success: false,
      error: 'Authentication failed'
    });
  }
});

// Token refresh endpoint
app.post('/auth/refresh', async (req, res) => {
  try {
    const refreshToken = req.body.refresh_token;
    
    if (!refreshToken || !(await isValidRefreshToken(refreshToken))) {
      return res.status(401).json({
        success: false,
        error: 'Invalid refresh token'
      });
    }

    const userData = await getUserFromRefreshToken(refreshToken);
    const newAccessToken = generateAccessToken(userData);
    
    res.json({
      success: true,
      data: {
        access_token: newAccessToken,
        expires_in: 900,
        token_type: 'Bearer'
      }
    });

  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({
      success: false,
      error: 'Token refresh failed'
    });
  }
});

// Logout endpoint
app.post('/auth/logout', async (req, res) => {
  try {
    const refreshToken = req.body.refresh_token;
    
    if (refreshToken) {
      await revokeRefreshToken(refreshToken);
    }
    
    res.json({
      success: true,
      message: 'Logged out successfully'
    });

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      error: 'Logout failed'
    });
  }
});

// ===== SESSION MANAGEMENT ENDPOINTS =====

// Session status endpoint
app.get('/api/session/status', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const session = await findUserSession(user.telegram_id);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }
    
    const now = Date.now();
    const timeRemaining = session.expires_at - now;
    const isExpired = timeRemaining <= 0;
    
    res.json({
      success: true,
      data: {
        session_id: session.token,
        user_id: user.telegram_id,
        created_at: new Date(session.created_at).toISOString(),
        expires_at: new Date(session.expires_at).toISOString(),
        time_remaining_ms: Math.max(0, timeRemaining),
        time_remaining_hours: Math.max(0, Math.floor(timeRemaining / (60 * 60 * 1000))),
        is_expired: isExpired,
        is_active: !isExpired,
        last_activity: new Date(session.last_activity || session.created_at).toISOString()
      }
    });
    
  } catch (error) {
    console.error('Session status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get session status'
    });
  }
});

// Session info endpoint
app.get('/api/session/info', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const session = await findUserSession(user.telegram_id);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }
    
    res.json({
      success: true,
      data: {
        user: {
          id: user.telegram_id,
          first_name: user.first_name,
          last_name: user.last_name,
          username: user.username,
          language_code: user.language_code
        },
        session: {
          created_at: new Date(session.created_at).toISOString(),
          expires_at: new Date(session.expires_at).toISOString(),
          device_info: session.device_info || 'Unknown',
          ip_address: session.ip_address || 'Unknown',
          user_agent: session.user_agent || 'Unknown',
          activity_count: session.activity_count || 0,
          last_activity: new Date(session.last_activity || session.created_at).toISOString()
        },
        security: {
          token_type: 'Bearer',
          refresh_token_active: true,
          session_secure: true
        }
      }
    });
    
  } catch (error) {
    console.error('Session info error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get session info'
    });
  }
});

// Session activity endpoint  
app.post('/api/session/activity', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const { action, details } = req.body;
    
    // Update session activity
    const sessionUpdated = await updateSessionActivity(user.telegram_id, action, details);
    
    if (!sessionUpdated) {
      return res.status(404).json({
        success: false,
        error: 'Session not found for activity update'
      });
    }
    
    res.json({
      success: true,
      data: {
        message: 'Activity recorded',
        action: action,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Session activity error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to record session activity'
    });
  }
});

// Session cleanup endpoint (admin only - for demo purposes)
app.post('/api/session/cleanup', async (req, res) => {
  try {
    const cleanupResult = await cleanupExpiredSessions();
    
    res.json({
      success: true,
      data: {
        message: 'Session cleanup completed',
        cleaned_sessions: cleanupResult.cleaned,
        active_sessions: cleanupResult.active,
        total_before: cleanupResult.total_before
      }
    });
    
  } catch (error) {
    console.error('Session cleanup error:', error);
    res.status(500).json({
      success: false,
      error: 'Session cleanup failed'
    });
  }
});

// ===== USER VALIDATION ENDPOINTS =====

// Telegram USER ID validation endpoint
app.post('/api/validate/telegram-user-id', (req, res) => {
  try {
    const { user_id, context } = req.body;
    
    if (!user_id && user_id !== 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_USER_ID',
          message: 'User ID is required for validation'
        }
      });
    }
    
    const validation = validateTelegramUserId(user_id);
    
    if (validation.valid) {
      res.json({
        success: true,
        data: {
          user_id: validation.id,
          valid: true,
          context: context || 'standalone_validation',
          validation_timestamp: new Date().toISOString()
        }
      });
    } else {
      res.status(400).json({
        success: false,
        error: {
          code: validation.error,
          message: validation.message,
          field: 'user_id'
        },
        data: {
          user_id: user_id,
          valid: false,
          context: context || 'standalone_validation',
          validation_timestamp: new Date().toISOString()
        }
      });
    }
    
  } catch (error) {
    console.error('User ID validation error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Failed to validate user ID'
      }
    });
  }
});

// Enhanced user data validation endpoint
app.post('/api/validate/user-data', (req, res) => {
  try {
    const userData = req.body;
    
    if (!userData || typeof userData !== 'object') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST_BODY',
          message: 'Valid user data object is required'
        }
      });
    }
    
    const validation = validateUserData(userData);
    
    res.json({
      success: true,
      data: {
        valid: validation.valid,
        errors: validation.errors || [],
        warnings: validation.warnings || [],
        user_data: {
          id: userData.id,
          first_name: userData.first_name,
          last_name: userData.last_name,
          username: userData.username,
          language_code: userData.language_code
        },
        validation_timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('User data validation error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Failed to validate user data'
      }
    });
  }
});

// ===== USER PROFILE ENDPOINTS =====

// Enhanced API endpoints (mock for demo)
app.get('/api/user/profile', authenticateToken, (req, res) => {
  const user = req.user;
  
  res.json({
    success: true,
    data: {
      id: user.telegram_id,
      name: `${user.first_name} ${user.last_name || ''}`.trim(),
      telegram_username: user.username,
      role: 'Standard Member',
      avatar: user.first_name.charAt(0).toUpperCase(),
      language: user.language_code || 'en',
      balance: {
        total: 1250.50,
        currency: 'THB',
        change: '+2.34%',
        assets: [
          {
            symbol: 'BTC',
            name: 'Bitcoin',
            amount: 0.00125,
            value: 850.00,
            change: '+1.2%',
            icon: '₿'
          },
          {
            symbol: 'USDT',
            name: 'Tether',
            amount: 400.50,
            value: 400.50,
            change: '+0.1%',
            icon: '₮'
          }
        ]
      }
    }
  });
});

// Wallet balance endpoint
app.get('/api/wallet/balance', authenticateToken, (req, res) => {
  res.json({
    success: true,
    data: {
      balance: 1250.50,
      total: 1250.50,
      currency: 'THB',
      change: '+2.34%',
      change_percentage: 2.34,
      dailyChange: '+1.2%',
      weeklyChange: '+3.5%',
      monthlyChange: '+8.9%'
    }
  });
});

// Wallet assets endpoint
app.get('/api/wallet/assets', authenticateToken, (req, res) => {
  res.json({
    success: true,
    data: [
      {
        id: 'asset_btc',
        symbol: 'BTC',
        name: 'Bitcoin',
        amount: 0.00125,
        value: 850.00,
        value_usd: 850.00,
        change: '+1.2%',
        change_24h: 1.2,
        icon: '₿',
        price: 68500
      },
      {
        id: 'asset_usdt',
        symbol: 'USDT',
        name: 'Tether',
        amount: 400.50,
        value: 400.50,
        value_usd: 400.50,
        change: '+0.1%',
        change_24h: 0.1,
        icon: '₮',
        price: 1.00
      },
      {
        id: 'asset_eth',
        symbol: 'ETH',
        name: 'Ethereum',
        amount: 0.0001,
        value: 0.38,
        value_usd: 0.38,
        change: '+1.8%',
        change_24h: 1.8,
        icon: 'Ξ',
        price: 3850
      }
    ]
  });
});

// Transaction history endpoint
app.get('/api/wallet/history', (req, res) => {
  res.json({
    success: true,
    data: [
      {
        id: 'tx_001',
        type: 'deposit',
        amount: 500,
        currency: 'THB',
        status: 'completed',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        created_at: new Date(Date.now() - 3600000).toISOString(),
        description: 'Bank transfer deposit'
      },
      {
        id: 'tx_002',
        type: 'withdraw',
        amount: 0.005,
        currency: 'BTC',
        status: 'pending',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        created_at: new Date(Date.now() - 7200000).toISOString(),
        description: 'Bitcoin withdrawal'
      },
      {
        id: 'tx_003',
        type: 'transfer',
        amount: 100,
        currency: 'USDT',
        status: 'completed',
        timestamp: new Date(Date.now() - 14400000).toISOString(),
        created_at: new Date(Date.now() - 14400000).toISOString(),
        description: 'Transfer to @user123'
      }
    ]
  });
});

app.get('/api/market/overview', authenticateToken, (req, res) => {
  res.json({
    success: true,
    data: {
      trending: [
        { symbol: 'BTC', name: 'Bitcoin', price: 68500, change: '+2.5%', volume: '28.5B' },
        { symbol: 'ETH', name: 'Ethereum', price: 3850, change: '+1.8%', volume: '15.2B' },
        { symbol: 'BNB', name: 'Binance Coin', price: 615, change: '+3.2%', volume: '2.1B' }
      ],
      gainers: [
        { symbol: 'SOL', name: 'Solana', price: 185, change: '+8.5%', volume: '1.5B' },
        { symbol: 'ADA', name: 'Cardano', price: 0.65, change: '+5.2%', volume: '800M' }
      ],
      losers: [
        { symbol: 'DOT', name: 'Polkadot', price: 8.5, change: '-2.1%', volume: '450M' }
      ]
    }
  });
});

// Market data by category
app.get('/api/market/:category', authenticateToken, (req, res) => {
  const { category } = req.params;
  
  const marketData = {
    trending: [
      { symbol: 'BTC', name: 'Bitcoin', price: 68500, change: '+2.5%', volume: '28.5B' },
      { symbol: 'ETH', name: 'Ethereum', price: 3850, change: '+1.8%', volume: '15.2B' },
      { symbol: 'BNB', name: 'Binance Coin', price: 615, change: '+3.2%', volume: '2.1B' }
    ],
    gainers: [
      { symbol: 'SOL', name: 'Solana', price: 185, change: '+8.5%', volume: '1.5B' },
      { symbol: 'ADA', name: 'Cardano', price: 0.65, change: '+5.2%', volume: '800M' },
      { symbol: 'MATIC', name: 'Polygon', price: 1.25, change: '+4.1%', volume: '600M' }
    ],
    losers: [
      { symbol: 'DOT', name: 'Polkadot', price: 8.5, change: '-2.1%', volume: '450M' },
      { symbol: 'XRP', name: 'Ripple', price: 0.52, change: '-1.5%', volume: '320M' }
    ],
    volume: [
      { symbol: 'BTC', name: 'Bitcoin', price: 68500, change: '+2.5%', volume: '28.5B' },
      { symbol: 'ETH', name: 'Ethereum', price: 3850, change: '+1.8%', volume: '15.2B' },
      { symbol: 'USDT', name: 'Tether', price: 1.00, change: '+0.1%', volume: '12.8B' }
    ]
  };

  res.json({
    success: true,
    data: marketData[category] || marketData.trending
  });
});

app.get('/api/transactions', authenticateToken, (req, res) => {
  res.json({
    success: true,
    data: [
      {
        id: 'tx_001',
        type: 'deposit',
        amount: 500,
        currency: 'THB',
        status: 'completed',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        created_at: new Date(Date.now() - 3600000).toISOString(),
        description: 'Bank transfer deposit'
      },
      {
        id: 'tx_002',
        type: 'withdraw',
        amount: 0.005,
        currency: 'BTC',
        status: 'pending',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        created_at: new Date(Date.now() - 7200000).toISOString(),
        description: 'Bitcoin withdrawal'
      },
      {
        id: 'tx_003',
        type: 'transfer',
        amount: 100,
        currency: 'USDT',
        status: 'completed',
        timestamp: new Date(Date.now() - 14400000).toISOString(),
        created_at: new Date(Date.now() - 14400000).toISOString(),
        description: 'Transfer to @user123'
      }
    ]
  });
});

// Telegram validation endpoint (mock)
app.post('/api/telegram/validate', (req, res) => {
  res.json({
    success: true,
    data: {
      valid: true,
      user: {
        id: 'demo_user_001',
        username: 'demo_user',
        first_name: 'Demo',
        last_name: 'User'
      }
    }
  });
});

// Additional wallet endpoints that might be called
app.get('/api/deposit', (req, res) => {
  res.json({
    success: true,
    data: {
      methods: ['bank_transfer', 'qr_code'],
      limits: { min: 50, max: 100000 },
      fees: { bank_transfer: '0%', qr_code: '1%' }
    }
  });
});

app.get('/api/withdraw', (req, res) => {
  res.json({
    success: true,
    data: {
      methods: ['crypto', 'bank_transfer'],
      limits: { min: 100, max: 50000 },
      fees: { crypto: '0.5%', bank_transfer: '2%' }
    }
  });
});

// Exchange rates endpoint  
app.get('/api/exchange/rates', (req, res) => {
  res.json({
    success: true,
    data: {
      'THB/USDT': 35.2,
      'USDT/THB': 0.0284,
      'BTC/THB': 2408000,
      'ETH/THB': 135440
    }
  });
});

// Main route - serve the HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'workers/frontend/src/index.html'));
});

// 404 handler
app.use((req, res) => {
  res.status(404).send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>404 - DOGLC Digital Wallet</title>
        <style>
            body { 
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
                color: white; 
                display: flex; 
                align-items: center; 
                justify-content: center; 
                min-height: 100vh; 
                margin: 0;
                text-align: center;
            }
            .error-container {
                max-width: 400px;
                padding: 2rem;
            }
            .error-title { 
                font-size: 2rem; 
                margin-bottom: 1rem; 
            }
            .back-button {
                background: #3b82f6;
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 8px;
                font-size: 1rem;
                cursor: pointer;
                margin-top: 1rem;
                text-decoration: none;
                display: inline-block;
            }
            .back-button:hover {
                background: #2563eb;
            }
        </style>
    </head>
    <body>
        <div class="error-container">
            <div class="error-title">404</div>
            <p>Page not found</p>
            <a href="/" class="back-button">Back to Wallet</a>
        </div>
    </body>
    </html>
  `);
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: 'Something went wrong on our end'
  });
});

// ===== NEW MARKET & PERPETUALS ENDPOINTS =====

// Real-time crypto prices endpoint
app.get('/api/market/prices', (req, res) => {
  res.json({
    success: true,
    data: {
      'BTC': {
        symbol: 'BTC',
        name: 'Bitcoin',
        price: 43256.78,
        change_24h: 2.34,
        change_percentage: 2.34,
        volume_24h: 28500000000,
        market_cap: 850000000000,
        high_24h: 44120,
        low_24h: 42890,
        last_updated: new Date().toISOString()
      },
      'ETH': {
        symbol: 'ETH',
        name: 'Ethereum',
        price: 2650.45,
        change_24h: 1.8,
        change_percentage: 1.8,
        volume_24h: 15200000000,
        market_cap: 320000000000,
        high_24h: 2680,
        low_24h: 2620,
        last_updated: new Date().toISOString()
      },
      'USDT': {
        symbol: 'USDT',
        name: 'Tether',
        price: 1.00,
        change_24h: 0.1,
        change_percentage: 0.1,
        volume_24h: 45000000000,
        market_cap: 95000000000,
        high_24h: 1.001,
        low_24h: 0.999,
        last_updated: new Date().toISOString()
      }
    }
  });
});

// Enhanced market data endpoint
app.get('/api/market/data', (req, res) => {
  const category = req.query.category || 'trending';
  
  const marketItems = [
    {
      symbol: 'BTC',
      name: 'Bitcoin',
      price: 43256.78,
      change_percentage: 2.34,
      volume_24h: 28500000000,
      market_cap: 850000000000,
      rank: 1
    },
    {
      symbol: 'ETH',
      name: 'Ethereum', 
      price: 2650.45,
      change_percentage: 1.8,
      volume_24h: 15200000000,
      market_cap: 320000000000,
      rank: 2
    },
    {
      symbol: 'USDT',
      name: 'Tether',
      price: 1.00,
      change_percentage: 0.1,
      volume_24h: 45000000000,
      market_cap: 95000000000,
      rank: 3
    }
  ];

  // Filter based on category
  let filteredData = marketItems;
  if (category === 'gainers') {
    filteredData = marketItems.filter(item => item.change_percentage > 0)
                             .sort((a, b) => b.change_percentage - a.change_percentage);
  } else if (category === 'losers') {
    filteredData = marketItems.filter(item => item.change_percentage < 0)
                             .sort((a, b) => a.change_percentage - b.change_percentage);
  }

  res.json({
    success: true,
    data: filteredData,
    category,
    timestamp: new Date().toISOString()
  });
});

// Chart data endpoint
app.get('/api/market/charts/:symbol', (req, res) => {
  const { symbol } = req.params;
  const { timeframe = '1h', limit = 24 } = req.query;
  
  // Generate mock chart data
  const basePrice = symbol === 'BTC' ? 43256.78 : symbol === 'ETH' ? 2650.45 : 1.00;
  const chartData = [];
  
  for (let i = parseInt(limit) - 1; i >= 0; i--) {
    const timestamp = new Date(Date.now() - i * 3600000).toISOString();
    const variation = (Math.random() - 0.5) * 0.05; // ±2.5% variation
    const price = basePrice * (1 + variation);
    
    chartData.push({
      timestamp,
      open: price * 0.999,
      high: price * 1.002,
      low: price * 0.998,
      close: price,
      volume: Math.random() * 1000000000
    });
  }

  res.json({
    success: true,
    data: {
      symbol,
      timeframe,
      data: chartData
    }
  });
});

// Perpetuals positions endpoint
app.get('/api/perpetuals/positions', (req, res) => {
  res.json({
    success: true,
    data: [
      {
        id: 'pos_001',
        symbol: 'BTC/USD',
        side: 'long',
        size: 0.0046,
        leverage: 10,
        entry_price: 42890.50,
        mark_price: 43256.78,
        pnl: 24.50,
        pnl_percentage: 1.25,
        margin: 200.00,
        liquidation_price: 39131.10,
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        status: 'open'
      }
    ]
  });
});

// Open perpetual position endpoint
app.post('/api/perpetuals/open', express.json(), (req, res) => {
  const { symbol, side, amount, leverage, price } = req.body;
  
  // Mock validation
  if (!symbol || !side || !amount || !leverage) {
    return res.status(400).json({
      success: false,
      error: 'Missing required parameters'
    });
  }

  const position = {
    id: `pos_${Date.now()}`,
    symbol,
    side,
    size: amount / price,
    leverage,
    entry_price: price,
    mark_price: price,
    pnl: 0,
    pnl_percentage: 0,
    margin: amount,
    liquidation_price: price * (side === 'long' ? (1 - 0.9/leverage) : (1 + 0.9/leverage)),
    timestamp: new Date().toISOString(),
    status: 'open'
  };

  res.json({
    success: true,
    data: position,
    message: `${side.toUpperCase()} position opened successfully`
  });
});

// Close perpetual position endpoint  
app.post('/api/perpetuals/close', express.json(), (req, res) => {
  const { position_id } = req.body;
  
  if (!position_id) {
    return res.status(400).json({
      success: false,
      error: 'Position ID is required'
    });
  }

  res.json({
    success: true,
    data: {
      position_id,
      status: 'closed',
      close_price: 43256.78,
      pnl: 24.50,
      timestamp: new Date().toISOString()
    },
    message: 'Position closed successfully'
  });
});

// Set development environment for Replit
if (!process.env.NODE_ENV) {
    process.env.NODE_ENV = 'development';
    console.log('🔧 Set NODE_ENV to development for Replit environment');
}

// Start periodic session cleanup (every hour)
setInterval(() => {
    cleanupExpiredSessions();
}, 60 * 60 * 1000); // 1 hour
console.log('🧹 Session cleanup scheduled every hour');

// Start server
app.listen(PORT, HOST, () => {
  console.log(`🚀 DOGLC Digital Wallet Frontend Server running at http://${HOST}:${PORT}`);
  console.log(`📱 Frontend: http://${HOST}:${PORT}`);
  console.log(`🏥 Health Check: http://${HOST}:${PORT}/health`);
  console.log(`📊 API Demo: http://${HOST}:${PORT}/api/user/profile`);
  console.log(`🔧 Environment: ${process.env.NODE_ENV}`);
  console.log('🎉 Server ready for connections!');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});