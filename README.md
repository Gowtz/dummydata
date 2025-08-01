# Blog API Server

A Node.js Express server with organized MVC structure and SQLite database for serving blog content with various endpoints for retrieving, searching, filtering, and managing blogs with full CRUD operations.

## 🏗️ Project Structure

```
server/
├── src/
│   ├── config/
│   │   └── database.js          # PostgreSQL configuration and connection pool
│   ├── controllers/
│   │   └── blogController.js    # Blog controller with business logic
│   ├── data/
│   │   └── blogs.json          # Blog data for seeding
│   ├── middleware/
│   │   └── errorHandler.js     # Error handling middleware
│   ├── models/
│   │   └── Blog.js            # Blog model with PostgreSQL queries
│   ├── routes/
│   │   └── blogRoutes.js      # Blog routes definition
│   ├── scripts/
│   │   ├── initDb.js          # PostgreSQL database initialization script
│   │   └── seed.js            # Database seeding script
│   └── server.js              # Main application file
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Initialize the database:
   ```bash
   npm run db:init
   ```

4. Seed the database with blog data:
   ```bash
   npm run seed
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Start the production server:
   ```bash
   npm start
   ```

The server will start on `http://localhost:3000`

## 🗄️ Database Setup

### PostgreSQL Database

The application uses PostgreSQL for data storage with the following schema:

#### Tables
- **blogs**: Stores blog posts with metadata
- **tags**: Stores unique tags
- **blog_tags**: Junction table linking blogs to tags

#### Key Features
- ✅ **Relational Data**: Proper relationships between blogs and tags
- ✅ **Indexes**: Optimized queries with database indexes
- ✅ **Foreign Keys**: Referential integrity with CASCADE deletes
- ✅ **Full-text Search**: PostgreSQL ILIKE search functionality
- ✅ **Connection Pooling**: Efficient database connections
- ✅ **Transaction Support**: ACID compliance for data integrity

### Database Scripts

- `npm run db:init`: Creates database tables and indexes
- `npm run seed`: Populates database with blog data from JSON

### Environment Variables

Set up your PostgreSQL connection using `DATABASE_URL`:

```bash
DATABASE_URL=postgresql://username:password@host:port/database
NODE_ENV=development
```

Example:
```bash
DATABASE_URL=postgresql://postgres:password@localhost:5432/blog_db
```

## 📚 API Endpoints

### Base URL
```
http://localhost:3000/api/blogs
```

### Complete CRUD Operations

#### **GET Endpoints**

##### Get All Blogs
```http
GET /api/blogs
```

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "id": 1,
      "title": "Getting Started with React",
      "slug": "getting-started-with-react",
      "excerpt": "React has become one of the most popular...",
      "author": "Tech Writer",
      "publishedAt": "2024-01-15T10:00:00Z",
      "tags": ["react", "javascript", "frontend"]
    }
  ]
}
```

##### Get Paginated Blogs
```http
GET /api/blogs?page=1&limit=10
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 30,
    "pages": 3,
    "hasNext": true,
    "hasPrev": false
  },
  "data": [...]
}
```

##### Get Blog by ID
```http
GET /api/blogs/:id
```

##### Get Blog by Slug
```http
GET /api/blogs/slug/:slug
```

##### Search Blogs
```http
GET /api/blogs/search?q=react
```

##### Get Blogs by Tag
```http
GET /api/blogs/tag/:tag
```

##### Get Blogs by Author
```http
GET /api/blogs/author/:author
```

##### Get All Tags
```http
GET /api/blogs/tags/all
```

##### Get All Authors
```http
GET /api/blogs/authors/all
```

#### **POST Endpoint - Create Blog**

```http
POST /api/blogs
```

**Request Body:**
```json
{
  "title": "New Blog Post",
  "content": "<h1>Blog content here</h1><p>This is the blog content.</p>",
  "excerpt": "Short description of the blog post",
  "author": "Author Name",
  "tags": ["tag1", "tag2", "tag3"],
  "slug": "optional-custom-slug"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Blog created successfully",
  "data": {
    "id": 6,
    "title": "New Blog Post",
    "slug": "new-blog-post",
    "content": "<h1>Blog content here</h1><p>This is the blog content.</p>",
    "excerpt": "Short description of the blog post",
    "author": "Author Name",
    "publishedAt": "2025-07-31T12:18:28.041Z",
    "tags": ["tag1", "tag2", "tag3"],
    "createdAt": "2025-07-31T12:18:28.042Z",
    "updatedAt": "2025-07-31T12:18:28.042Z"
  }
}
```

**Validation:**
- ✅ **Required**: `title` and `content`
- ✅ **Optional**: `excerpt`, `author`, `tags`, `slug`, `publishedAt`
- ✅ **Auto-generated**: `slug` (from title), `id`, `createdAt`, `updatedAt`

#### **PUT Endpoint - Full Update**

```http
PUT /api/blogs/:id
```

**Request Body (all fields required):**
```json
{
  "title": "Updated Blog Title",
  "content": "<h1>Updated content</h1><p>This is the updated content.</p>",
  "excerpt": "Updated excerpt",
  "author": "Updated Author",
  "tags": ["updated", "tags"],
  "slug": "updated-slug"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Blog updated successfully",
  "data": {
    "id": 1,
    "title": "Updated Blog Title",
    "slug": "updated-slug",
    "content": "<h1>Updated content</h1><p>This is the updated content.</p>",
    "excerpt": "Updated excerpt",
    "author": "Updated Author",
    "publishedAt": "2024-01-15T10:00:00Z",
    "tags": ["updated", "tags"],
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2025-07-31T12:20:15.123Z"
  }
}
```

#### **PATCH Endpoint - Partial Update**

```http
PATCH /api/blogs/:id
```

**Request Body (only fields to update):**
```json
{
  "title": "Only update the title",
  "excerpt": "Only update the excerpt"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Blog updated successfully",
  "data": {
    "id": 1,
    "title": "Only update the title",
    "slug": "getting-started-with-react",
    "content": "<h1>Original content remains unchanged</h1>",
    "excerpt": "Only update the excerpt",
    "author": "Tech Writer",
    "publishedAt": "2024-01-15T10:00:00Z",
    "tags": ["react", "javascript", "frontend"],
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2025-07-31T12:21:30.456Z"
  }
}
```

#### **DELETE Endpoint - Remove Blog**

```http
DELETE /api/blogs/:id
```

**Response:**
```json
{
  "success": true,
  "message": "Blog deleted successfully",
  "data": {
    "id": 1,
    "title": "Deleted Blog Post",
    "slug": "deleted-blog-post",
    "content": "<h1>This blog was deleted</h1>",
    "excerpt": "This blog post was deleted",
    "author": "Author Name",
    "publishedAt": "2024-01-15T10:00:00Z",
    "tags": ["deleted", "blog"],
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

### Health Check
```http
GET /health
```

## 🏗️ Architecture

### MVC Pattern

- **Models** (`src/models/`): Handle data operations and business logic
- **Views** (API responses): JSON responses sent to clients
- **Controllers** (`src/controllers/`): Handle HTTP requests and responses
- **Routes** (`src/routes/`): Define API endpoints and map them to controllers

### Key Features

- ✅ **Organized Structure**: Clean separation of concerns
- ✅ **SQLite Database**: Lightweight, file-based database
- ✅ **Relational Data**: Proper relationships between entities
- ✅ **Error Handling**: Comprehensive error handling middleware
- ✅ **Pagination**: Built-in pagination support
- ✅ **Search**: Full-text search across titles, content, and tags
- ✅ **Filtering**: Filter by tags and authors
- ✅ **CORS**: Cross-origin resource sharing enabled
- ✅ **Health Check**: Server health monitoring endpoint
- ✅ **CRUD Operations**: Complete Create, Read, Update, Delete functionality
- ✅ **Validation**: Input validation and error handling
- ✅ **Auto-generation**: Automatic slug and ID generation

### Data Structure

Each blog post contains:
- `id`: Unique identifier
- `title`: Blog post title
- `slug`: URL-friendly identifier
- `content`: Full HTML content
- `excerpt`: Short description
- `author`: Author name
- `publishedAt`: Publication date
- `tags`: Array of tags
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

## 🔧 Configuration

### Environment Variables

Create a `.env` file for environment-specific configuration:

```env
PORT=3000
NODE_ENV=development
```

### Database Configuration

The SQLite database is configured in `src/config/database.js`:
- Database file: `database.sqlite` (in project root)
- Verbose logging in development mode
- Automatic path resolution

## 🛠️ Development

### Adding New Blogs

1. Edit `src/data/blogs.json`
2. Add new blog entries following the existing structure
3. Run `npm run seed` to update the database

### Database Operations

- **Initialize**: `npm run db:init`
- **Seed**: `npm run seed`
- **Reset**: Delete `database.sqlite` and run init + seed

### Adding New Endpoints

1. Add controller method in `src/controllers/blogController.js`
2. Add route in `src/routes/blogRoutes.js`
3. Update documentation

### Error Handling

The application includes comprehensive error handling:
- 404 errors for non-existent routes
- 500 errors for server issues
- 400 errors for validation failures
- 409 errors for conflicts (e.g., duplicate slugs)
- Proper error messages and status codes

## 📝 Example Usage

### Using cURL

```bash
# Get all blogs
curl http://localhost:3000/api/blogs

# Create a new blog
curl -X POST http://localhost:3000/api/blogs \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Blog Post",
    "content": "<h1>Blog content here</h1>",
    "excerpt": "Short description",
    "author": "Author Name",
    "tags": ["tag1", "tag2"]
  }'

# Update a blog (full update)
curl -X PUT http://localhost:3000/api/blogs/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "content": "<h1>Updated content</h1>",
    "excerpt": "Updated excerpt",
    "author": "Updated Author",
    "tags": ["updated", "tags"]
  }'

# Update a blog (partial update)
curl -X PATCH http://localhost:3000/api/blogs/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Only update title"
  }'

# Delete a blog
curl -X DELETE http://localhost:3000/api/blogs/1

# Search for blogs
curl http://localhost:3000/api/blogs/search?q=react

# Get paginated blogs
curl http://localhost:3000/api/blogs?page=1&limit=5

# Get blogs by tag
curl http://localhost:3000/api/blogs/tag/javascript
```

### Using JavaScript Fetch

```javascript
// Create a new blog
const response = await fetch('http://localhost:3000/api/blogs', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: 'New Blog Post',
    content: '<h1>Blog content here</h1>',
    excerpt: 'Short description',
    author: 'Author Name',
    tags: ['tag1', 'tag2']
  })
});

const newBlog = await response.json();

// Update a blog
const updateResponse = await fetch('http://localhost:3000/api/blogs/1', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: 'Updated Title',
    content: '<h1>Updated content</h1>',
    excerpt: 'Updated excerpt',
    author: 'Updated Author',
    tags: ['updated', 'tags']
  })
});

// Delete a blog
const deleteResponse = await fetch('http://localhost:3000/api/blogs/1', {
  method: 'DELETE'
});
```

## 🚀 Deployment

### Production

1. Set `NODE_ENV=production`
2. Run `npm run db:init` to create database
3. Run `npm run seed` to populate data
4. Use `npm start` to run the server
5. Consider using PM2 for process management

#### Built-in Keep-Alive

The server automatically keeps itself awake in production by:
- Pinging itself every 14 minutes (configurable)
- Only runs when `NODE_ENV=production`
- Logs keep-alive status to console

#### Wake-up Endpoints

- **`GET /wake`** - Wake up the server and return status
- **`GET /health`** - Enhanced health check with detailed metrics
- **`GET /ping`** - Simple ping endpoint for monitoring services

#### Environment Variables

```bash
NODE_ENV=production                           # Enable built-in keep-alive
SERVER_URL=https://your-app.onrender.com     # Your Render app URL (optional)
KEEP_ALIVE_INTERVAL=840000                   # 14 minutes (default)
```

#### External Monitoring Services (Optional)

You can also use external monitoring services as backup:

- **UptimeRobot**: Set up monitoring for `/ping` endpoint
- **Cron-job.org**: Create a cron job to ping `/wake` every 14 minutes
- **Render's built-in monitoring**: Configure health checks

#### Manual Testing

Test the wake-up endpoints:

```bash
# Test wake-up endpoint
curl https://your-app.onrender.com/wake

# Test health check
curl https://your-app.onrender.com/health

# Test ping endpoint
curl https://your-app.onrender.com/ping
```

### Docker (Future Enhancement)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run db:init
RUN npm run seed
EXPOSE 3000
CMD ["npm", "start"]
```

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For support and questions, please open an issue on GitHub. 