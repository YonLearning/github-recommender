const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// GitHub API configuration
const GITHUB_TOKEN = process.env.GITHUB_TOKEN; // Optional: for higher rate limits
const BASE_URL = 'https://api.github.com';

// Topic categories to track
const CATEGORIES = {
  'ai-ml': [' artificial-intelligence', ' machine-learning', ' deep-learning', ' chatgpt', ' llm', ' gpt'],
  'web3': [' web3', ' blockchain', ' cryptocurrency', ' ethereum', ' solana', ' defi', ' smart-contracts'],
  'dev-tools': [' developer-tools', ' cli', ' docker', ' kubernetes', ' devops'],
  'frontend': [' react', ' vue', ' angular', ' nextjs', ' typescript', ' javascript'],
  'backend': [' nodejs', ' python', ' go', ' rust', ' api', ' database'],
  'security': [' security', ' cryptography', ' privacy', ' hacking'],
  'games': [' game-development', ' game-engine', ' indie-games'],
  'open-source': [' open-source', ' oss']
};

const CATEGORY_NAMES = {
  'ai-ml': '🤖 AI & Machine Learning',
  'web3': '⛓️ Web3 & Blockchain',
  'dev-tools': '🛠️ Developer Tools',
  'frontend': '💻 Frontend Development',
  'backend': '⚙️ Backend Development',
  'security': '🔒 Security & Privacy',
  'games': '🎮 Game Development',
  'open-source': '🌍 Open Source'
};

// Fetch repos by topic
async function fetchReposByTopic(topic, limit = 10) {
  try {
    const headers = GITHUB_TOKEN ? { 'Authorization': `token ${GITHUB_TOKEN}` } : {};
    headers['Accept'] = 'application/vnd.github.v3+json';
    
    const response = await axios.get(`${BASE_URL}/search/repositories`, {
      headers,
      params: {
        q: `${topic} stars:>1000`,
        sort: 'stars',
        order: 'desc',
        per_page: limit
      }
    });
    
    return response.data.items.map(repo => ({
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language,
      topics: repo.topics,
      url: repo.html_url,
      owner: repo.owner.login,
      ownerAvatar: repo.owner.avatar_url,
      createdAt: repo.created_at,
      updatedAt: repo.updated_at
    }));
  } catch (error) {
    console.error(`Error fetching repos for topic ${topic}:`, error.message);
    return [];
  }
}

// Analyze repo functionality from description
function analyzeRepoPurpose(repo) {
  const desc = (repo.description || '').toLowerCase();
  const topics = (repo.topics || []).join(' ').toLowerCase();
  const name = repo.name.toLowerCase();
  
  const purposes = [];
  
  // AI/ML
  if (desc.includes('ai') || desc.includes('machine learning') || desc.includes('neural') || 
      topics.includes('artificial-intelligence') || topics.includes('machine-learning')) {
    purposes.push('AI/ML');
  }
  
  // LLM/Chat
  if (desc.includes('llm') || desc.includes('gpt') || desc.includes('chat') || desc.includes('language model')) {
    purposes.push('LLM/Chat');
  }
  
  // Web3/Blockchain
  if (desc.includes('blockchain') || desc.includes('web3') || desc.includes('ethereum') || 
      desc.includes('crypto') || desc.includes('defi') || topics.includes('web3')) {
    purposes.push('Web3/Blockchain');
  }
  
  // API/Backend
  if (desc.includes('api') || desc.includes('backend') || desc.includes('server')) {
    purposes.push('API/Backend');
  }
  
  // CLI/Tools
  if (desc.includes('cli') || desc.includes('command') || desc.includes('tool')) {
    purposes.push('CLI/Tools');
  }
  
  // UI/Frontend
  if (desc.includes('ui') || desc.includes('frontend') || desc.includes('component') || 
      desc.includes('react') || desc.includes('vue')) {
    purposes.push('UI/Frontend');
  }
  
  // Database
  if (desc.includes('database') || desc.includes('db') || desc.includes('sql') || desc.includes('nosql')) {
    purposes.push('Database');
  }
  
  // Security
  if (desc.includes('security') || desc.includes('hack') || desc.includes('privacy') || 
      desc.includes('encryption') || topics.includes('security')) {
    purposes.push('Security');
  }
  
  return purposes.length > 0 ? purposes : ['General'];
}

// Get trending repos from multiple categories
app.get('/api/trending', async (req, res) => {
  try {
    const results = {};
    
    for (const [category, topics] of Object.entries(CATEGORIES)) {
      // Fetch from first topic in category
      const repos = await fetchReposByTopic(topics[0], 8);
      results[category] = {
        name: CATEGORY_NAMES[category],
        repos: repos.map(r => ({
          ...r,
          purposes: analyzeRepoPurpose(r)
        }))
      };
    }
    
    res.json({
      success: true,
      data: results,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get repos by specific category
app.get('/api/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const topics = CATEGORIES[category];
    
    if (!topics) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid category' 
      });
    }
    
    const allRepos = [];
    for (const topic of topics) {
      const repos = await fetchReposByTopic(topic, 5);
      allRepos.push(...repos);
    }
    
    // Deduplicate by fullName
    const seen = new Set();
    const uniqueRepos = allRepos.filter(r => {
      if (seen.has(r.fullName)) return false;
      seen.add(r.fullName);
      return true;
    });
    
    // Sort by stars
    uniqueRepos.sort((a, b) => b.stars - a.stars);
    
    res.json({
      success: true,
      category: category,
      categoryName: CATEGORY_NAMES[category],
      data: uniqueRepos.map(r => ({
        ...r,
        purposes: analyzeRepoPurpose(r)
      })),
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get all categories
app.get('/api/categories', (req, res) => {
  res.json({
    success: true,
    categories: Object.entries(CATEGORY_NAMES).map(([key, value]) => ({
      id: key,
      name: value
    }))
  });
});

// Search repos
app.get('/api/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ 
        success: false, 
        error: 'Search query required' 
      });
    }
    
    const headers = GITHUB_TOKEN ? { 'Authorization': `token ${GITHUB_TOKEN}` } : {};
    headers['Accept'] = 'application/vnd.github.v3+json';
    
    const response = await axios.get(`${BASE_URL}/search/repositories`, {
      headers,
      params: {
        q: `${q} stars:>500`,
        sort: 'stars',
        order: 'desc',
        per_page: 20
      }
    });
    
    const repos = response.data.items.map(repo => ({
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language,
      topics: repo.topics,
      url: repo.html_url,
      owner: repo.owner.login,
      ownerAvatar: repo.owner.avatar_url,
      purposes: analyzeRepoPurpose(repo)
    }));
    
    res.json({
      success: true,
      query: q,
      data: repos,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString() 
  });
});

app.listen(PORT, () => {
  console.log(`🚀 GitHub Recommender running on port ${PORT}`);
});