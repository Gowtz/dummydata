const express = require('express');
const cors = require('cors');
const path = require('path');

// Import routes
const blogRoutes = require('./routes/blogRoutes');

// Import middleware
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files (if needed)
app.use('/static', express.static(path.join(__dirname, '../public')));

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Blog API Server',
    version: '1.0.0',
    endpoints: {
      blogs: {
        getAll: 'GET /api/blogs',
        getById: 'GET /api/blogs/:id',
        getBySlug: 'GET /api/blogs/slug/:slug',
        search: 'GET /api/blogs/search?q=query',
        getByTag: 'GET /api/blogs/tag/:tag',
        getByAuthor: 'GET /api/blogs/author/:author',
        getAllTags: 'GET /api/blogs/tags/all',
        getAllAuthors: 'GET /api/blogs/authors/all'
      }
    },
    pagination: {
      example: 'GET /api/blogs?page=1&limit=10'
    }
  });
});

// API Routes
app.use('/api/blogs', blogRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Error handling middleware (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📖 API Documentation: http://localhost:${PORT}`);
  console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
  console.log('\n📋 Available Endpoints:');
  console.log('  GET  /api/blogs                    - Get all blogs');
  console.log('  GET  /api/blogs/:id                 - Get blog by ID');
  console.log('  GET  /api/blogs/slug/:slug          - Get blog by slug');
  console.log('  GET  /api/blogs/search?q=query      - Search blogs');
  console.log('  GET  /api/blogs/tag/:tag            - Get blogs by tag');
  console.log('  GET  /api/blogs/author/:author      - Get blogs by author');
  console.log('  GET  /api/blogs/tags/all            - Get all tags');
  console.log('  GET  /api/blogs/authors/all         - Get all authors');
  console.log('  GET  /api/blogs?page=1&limit=10     - Get paginated blogs');
}); 