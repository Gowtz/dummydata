const express = require('express');
const cors = require('cors');
const path = require('path');
const https = require('https');
const http = require('http');

// Import routes
const blogRoutes = require('./routes/blogRoutes');

// Import middleware
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Track server start time for uptime calculation
const serverStartTime = new Date();

// Keep-alive configuration
const KEEP_ALIVE_INTERVAL = 14 * 60 * 1000; // 14 minutes
const SERVER_URL = process.env.SERVER_URL || `http://localhost:${PORT}`;

// Built-in keep-alive function
function keepAlive() {
  if (process.env.NODE_ENV === 'production' && SERVER_URL !== `http://localhost:${PORT}`) {
    const url = new URL(SERVER_URL + '/ping');
    const client = url.protocol === 'https:' ? https : http;
    
    const req = client.request(url, {
      method: 'GET',
      timeout: 10000
    }, (res) => {
      const timestamp = new Date().toISOString();
      if (res.statusCode === 200) {
        console.log(`✅ [${timestamp}] Keep-alive ping successful`);
      } else {
        console.log(`⚠️  [${timestamp}] Keep-alive ping status: ${res.statusCode}`);
      }
    });

    req.on('error', (err) => {
      const timestamp = new Date().toISOString();
      console.log(`❌ [${timestamp}] Keep-alive ping error: ${err.message}`);
    });

    req.on('timeout', () => {
      const timestamp = new Date().toISOString();
      console.log(`⏰ [${timestamp}] Keep-alive ping timeout`);
      req.destroy();
    });

    req.end();
  }
}

// Start keep-alive if in production
if (process.env.NODE_ENV === 'production') {
  console.log(`🌅 Keep-alive enabled - pinging every ${KEEP_ALIVE_INTERVAL / 1000 / 60} minutes`);
  setInterval(keepAlive, KEEP_ALIVE_INTERVAL);
  
  // Initial ping after 1 minute
  setTimeout(keepAlive, 60000);
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files (if needed)
app.use('/static', express.static(path.join(__dirname, '../public')));

// Wake-up endpoint for Render free tier
app.get('/wake', (req, res) => {
  res.json({
    success: true,
    message: 'Server is awake and ready!',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    serverStartTime: serverStartTime.toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Enhanced health check endpoint
app.get('/health', (req, res) => {
  const healthData = {
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    serverStartTime: serverStartTime.toISOString(),
    environment: process.env.NODE_ENV || 'development',
    cpu: {
      loadavg: Array.isArray(require('os').loadavg()) ? require('os').loadavg().map(v => Math.round(v * 100) / 100) : [],
      cpus: require('os').cpus().map(cpu => ({
        model: cpu.model,
        speed: cpu.speed,
        times: cpu.times
      }))
    },

    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024 * 100) / 100,
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024 * 100) / 100,
      external: Math.round(process.memoryUsage().external / 1024 / 1024 * 100) / 100
    },
    platform: {
      node: process.version,
      platform: process.platform,
      arch: process.arch
    }
  };
  
  res.json(healthData);
});

// Ping endpoint for external monitoring (like UptimeRobot)
app.get('/ping', (req, res) => {
  res.status(200).send('pong');
});

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Blog API Server',
    version: '1.0.0',
    endpoints: {
      blogs: {
        // GET endpoints
        getAll: 'GET /api/blogs',
        getById: 'GET /api/blogs/:id',
        getBySlug: 'GET /api/blogs/slug/:slug',
        search: 'GET /api/blogs/search?q=query',
        getByTag: 'GET /api/blogs/tag/:tag',
        getByAuthor: 'GET /api/blogs/author/:author',
        getAllTags: 'GET /api/blogs/tags/all',
        getAllAuthors: 'GET /api/blogs/authors/all',
        
        // POST endpoint
        create: 'POST /api/blogs',
        
        // PUT endpoint (full update)
        update: 'PUT /api/blogs/:id',
        
        // PATCH endpoint (partial update)
        patch: 'PATCH /api/blogs/:id',
        
        // DELETE endpoint
        delete: 'DELETE /api/blogs/:id'
      }
    },
    pagination: {
      example: 'GET /api/blogs?page=1&limit=10'
    },
    examples: {
      create: {
        method: 'POST',
        url: '/api/blogs',
        body: {
          title: 'New Blog Post',
          content: '<h1>Blog content here</h1>',
          excerpt: 'Short description',
          author: 'Author Name',
          tags: ['tag1', 'tag2'],
          slug: 'optional-slug'
        }
      },
      update: {
        method: 'PUT',
        url: '/api/blogs/1',
        body: {
          title: 'Updated Title',
          content: '<h1>Updated content</h1>',
          excerpt: 'Updated excerpt',
          author: 'Updated Author',
          tags: ['updated', 'tags']
        }
      },
      patch: {
        method: 'PATCH',
        url: '/api/blogs/1',
        body: {
          title: 'Only update title'
        }
      }
    }
  });
});

// API Routes
app.use('/api/blogs', blogRoutes);

// Error handling middleware (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📖 API Documentation: http://localhost:${PORT}`);
  console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
  console.log(`🌅 Wake-up Endpoint: http://localhost:${PORT}/wake`);
  console.log(`🏓 Ping Endpoint: http://localhost:${PORT}/ping`);
  console.log('\n📋 Available Endpoints:');
  console.log('  GET    /api/blogs                    - Get all blogs');
  console.log('  POST   /api/blogs                    - Create new blog');
  console.log('  GET    /api/blogs/:id                - Get blog by ID');
  console.log('  PUT    /api/blogs/:id                - Update blog (full)');
  console.log('  PATCH  /api/blogs/:id                - Update blog (partial)');
  console.log('  DELETE /api/blogs/:id                - Delete blog');
  console.log('  GET    /api/blogs/slug/:slug         - Get blog by slug');
  console.log('  GET    /api/blogs/search?q=query     - Search blogs');
  console.log('  GET    /api/blogs/tag/:tag           - Get blogs by tag');
  console.log('  GET    /api/blogs/author/:author     - Get blogs by author');
  console.log('  GET    /api/blogs/tags/all           - Get all tags');
  console.log('  GET    /api/blogs/authors/all        - Get all authors');
  console.log('  GET    /api/blogs?page=1&limit=10    - Get paginated blogs');
  console.log('\n🌅 Render Free Tier Endpoints:');
  console.log('  GET    /wake                         - Wake up server');
  console.log('  GET    /health                       - Enhanced health check');
  console.log('  GET    /ping                         - Simple ping for monitoring');
}); 