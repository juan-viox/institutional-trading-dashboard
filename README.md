# OpenClaw Institutional Trading Dashboard

A world-class institutional trading dashboard for smart money decision making. Built with Next.js 14 and React.

## Features

### 🎯 Institutional Trading Framework
- **Quantitative Scoring**: A+, A, B, No Trade grading system
- **Decision Hierarchy**: 10-step institutional checklist
- **Risk Management**: Kill switch after 2 consecutive losses
- **Session Limits**: 3 trades per session maximum

### 📊 Real-time Analysis
- **Market Sessions**: Asia, London, New York, Dead Zone tracking
- **Liquidity Events**: PDH/PDL sweeps, equal highs/lows, stop clusters
- **Structure Signals**: CHoCH, BOS, candle confirmations
- **Indicator Confluence**: RSI divergence, SMA alignment, Bollinger context

### 🛡️ Risk Management
- **Kill Switch**: Automatic suspension after 2 losses
- **Risk-Reward Ratio**: Visual slider with institutional thresholds
- **No-Trade Flags**: Clear warnings for poor conditions
- **Session Journal**: Track all trades with results

## Deployment

### Vercel (Recommended)
1. Push this repository to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your repository
4. Deploy with default settings

### Render
1. Push this repository to GitHub
2. Go to [Render](https://render.com)
3. Create a new Web Service
4. Connect your GitHub repository
5. Use build command: `npm run build`
6. Use start command: `npm start`

### Local Development
```bash
npm install
npm run dev
```

## Architecture

### Components
- **TradingDashboard**: Main dashboard component
- **ScoreRing**: Visual score display with grade
- **HierarchyCheck**: 10-step institutional checklist
- **KillSwitch**: Risk management component
- **TradeJournal**: Session trade logging
- **Panel**: Reusable panel component with glass effect

### Session Management
- **Asia Session (19-3 UTC)**: Range formation
- **London Session (3-8 UTC)**: Liquidity sweep/setup
- **New York Session (8-17 UTC)**: Expansion/true move
- **Dead Zone (17-19 UTC)**: Avoid trading

## Institutional Mindset

This dashboard enforces:
1. **No confirmation = no trade**
2. **Think like smart money, not retail**
3. **Capital preservation is priority #1**
4. **Patience in high-probability setups only**
5. **Structure-based entries, liquidity-based exits**

## Integration with OpenClaw

This dashboard is designed to work with:
- **OpenClaw Institutional Trading System**: `forex-trading-institutional.onrender.com`
- **OANDA API**: Live trading integration
- **8 AI Agents**: Specialized institutional analysis

## License

MIT
