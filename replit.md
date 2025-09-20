# DOGLC Digital Wallet - Replit Project Documentation

## Project Overview
DOGLC Digital Wallet is a comprehensive Telegram Bot-based digital wallet application originally designed for Cloudflare Workers. The project includes multiple workers for different functionalities:

- **Main Bot Worker**: Telegram bot functionality
- **Frontend Worker**: Web application interface 
- **Banking Worker**: Financial operations
- **Security Worker**: Security and OCR processing
- **Analytics Worker**: Data analysis

## Original Architecture
The project was designed as a multi-worker Cloudflare Workers application with:
- Cloudflare D1 databases
- KV storage for caching and sessions
- R2 buckets for file storage
- Telegram Bot API integration
- Complex multi-language support (Thai, English, Chinese, Khmer, Korean, Indonesian)

## Replit Adaptation Strategy
Since this is a Cloudflare Workers project, we need to focus on the components that can run in Replit:

### Frontend Application
- Location: `workers/frontend/`
- Has HTML, CSS, JavaScript files
- Can be served as a static web application
- Contains wallet interface with portfolio, market data, transactions

### Main Components to Adapt
1. **Frontend**: Serve the HTML/CSS/JS files on port 5000
2. **Static Assets**: Serve from the frontend directory
3. **Mock APIs**: Create basic API endpoints for the frontend to work

## Current Setup Status
- **Language**: Node.js already installed
- **Dependencies**: Telegraf, Wrangler, and other CF Workers tools installed
- **Environment**: Fresh import, needs adaptation for Replit

## User Preferences
- Focus on getting a working frontend application
- Use port 5000 for web interface
- Ensure proper host configuration for Replit proxy

## Recent Changes
- 2025-01-20: Initial project import from GitHub
- 2025-01-20: Started analysis and Replit adaptation planning

## Next Steps
1. Configure frontend to run on port 5000
2. Set up basic API endpoints for the frontend
3. Create workflow for the application
4. Test and deploy the working application