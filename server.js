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

// API endpoints (mock for demo)
app.get('/api/user/profile', (req, res) => {
  res.json({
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
  });
});

app.get('/api/market/overview', (req, res) => {
  res.json({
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
  });
});

app.get('/api/transactions', (req, res) => {
  res.json({
    transactions: [
      {
        id: 'tx_001',
        type: 'deposit',
        amount: 500,
        currency: 'THB',
        status: 'completed',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        description: 'Bank transfer deposit'
      },
      {
        id: 'tx_002',
        type: 'withdraw',
        amount: 0.005,
        currency: 'BTC',
        status: 'pending',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        description: 'Bitcoin withdrawal'
      },
      {
        id: 'tx_003',
        type: 'transfer',
        amount: 100,
        currency: 'USDT',
        status: 'completed',
        timestamp: new Date(Date.now() - 14400000).toISOString(),
        description: 'Transfer to @user123'
      }
    ]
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