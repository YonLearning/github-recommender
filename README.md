# GitHub Repo Recommender

AI-powered GitHub repository recommendations based on trending projects and functionality.

## Features

- 📊 **Live Trending Data** - Fetches directly from GitHub API
- 🏷️ **Categories**: AI/ML, Web3, Dev Tools, Frontend, Backend, Security, Games
- 🔍 **Smart Search** - Find repos by keyword
- 🏷️ **Auto-Purpose Detection** - Tags repos as AI, LLM, Web3, API, CLI, etc.
- 📈 **Stats Display** - Stars, forks, language, owner avatar

## Quick Start

```bash
# Install dependencies
npm install

# Run locally
npm start

# Visit http://localhost:3003
```

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `/api/trending` | All categories |
| `/api/category/:id` | Specific category |
| `/api/search?q=query` | Search repos |
| `/api/categories` | List categories |

## Categories

- `ai-ml` - 🤖 AI & Machine Learning
- `web3` - ⛓️ Web3 & Blockchain
- `dev-tools` - 🛠️ Developer Tools
- `frontend` - 💻 Frontend Development
- `backend` - ⚙️ Backend Development
- `security` - 🔒 Security & Privacy
- `games` - 🎮 Game Development

## Deployment

```bash
# With Docker
docker-compose up -d

# Manual
# 1. npm install
# 2. npm start
# 3. Configure nginx for subdomain
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 3003) |
| `GITHUB_TOKEN` | GitHub API token for higher rate limits |

## Tech Stack

- Node.js + Express
- GitHub REST API
- Vanilla HTML/CSS/JS frontend