/**
 * Simple Express Server for DOGLC Digital Wallet Frontend
 * Adapted from Cloudflare Workers to Replit Environment
 */

import express from 'express';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';

// ES module compatibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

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

// Enhanced API endpoints (mock for demo)
app.get('/api/user/profile', (req, res) => {
  res.json({
    success: true,
    data: {
      id: 'demo_user_001',
      name: 'Demo User',
      role: 'Standard Member',
      avatar: 'D',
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
app.get('/api/wallet/balance', (req, res) => {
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
app.get('/api/wallet/assets', (req, res) => {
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

app.get('/api/market/overview', (req, res) => {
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
app.get('/api/market/:category', (req, res) => {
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

app.get('/api/transactions', (req, res) => {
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

// Start server
app.listen(PORT, HOST, () => {
  console.log(`🚀 DOGLC Digital Wallet Frontend Server running at http://${HOST}:${PORT}`);
  console.log(`📱 Frontend: http://${HOST}:${PORT}`);
  console.log(`🏥 Health Check: http://${HOST}:${PORT}/health`);
  console.log(`📊 API Demo: http://${HOST}:${PORT}/api/user/profile`);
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