const Blog = require('../models/Blog');

class BlogController {
  // Get all blogs
  async getAllBlogs(req, res) {
    try {
      const { page, limit } = req.query;
      
      if (page || limit) {
        // Return paginated results
        const pageNum = parseInt(page) || 1;
        const limitNum = parseInt(limit) || 10;
        const result = await Blog.getPaginated(pageNum, limitNum);
        
        return res.json({
          success: true,
          count: result.blogs.length,
          pagination: result.pagination,
          data: result.blogs.map(blog => ({
            id: blog.id,
            title: blog.title,
            slug: blog.slug,
            excerpt: blog.excerpt,
            author: blog.author,
            publishedAt: blog.publishedAt,
            tags: blog.tags
          }))
        });
      }
      
      // Return all blogs without pagination
      const blogs = await Blog.getAll();
      
      res.json({
        success: true,
        count: blogs.length,
        data: blogs.map(blog => ({
          id: blog.id,
          title: blog.title,
          slug: blog.slug,
          excerpt: blog.excerpt,
          author: blog.author,
          publishedAt: blog.publishedAt,
          tags: blog.tags
        }))
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching blogs',
        error: error.message
      });
    }
  }

  // Create new blog
  async createBlog(req, res) {
    try {
      const { title, content, excerpt, author, tags, slug, publishedAt } = req.body;
      
      // Validate required fields
      if (!title) {
        return res.status(400).json({
          success: false,
          message: 'Title is required'
        });
      }
      
      if (!content) {
        return res.status(400).json({
          success: false,
          message: 'Content is required'
        });
      }
      
      // Create blog data object
      const blogData = {
        title,
        content,
        excerpt,
        author,
        tags: Array.isArray(tags) ? tags : [],
        slug,
        publishedAt
      };
      
      const newBlog = await Blog.create(blogData);
      
      res.status(201).json({
        success: true,
        message: 'Blog created successfully',
        data: newBlog
      });
    } catch (error) {
      if (error.message.includes('already exists')) {
        return res.status(409).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Error creating blog',
        error: error.message
      });
    }
  }

  // Update blog (PUT - full update)
  async updateBlog(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      // Validate required fields for full update
      if (!updateData.title || !updateData.content) {
        return res.status(400).json({
          success: false,
          message: 'Title and content are required for full update'
        });
      }
      
      const updatedBlog = await Blog.update(id, updateData);
      
      res.json({
        success: true,
        message: 'Blog updated successfully',
        data: updatedBlog
      });
    } catch (error) {
      if (error.message === 'Blog not found') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      
      if (error.message.includes('already exists')) {
        return res.status(409).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Error updating blog',
        error: error.message
      });
    }
  }

  // Patch blog (PATCH - partial update)
  async patchBlog(req, res) {
    try {
      const { id } = req.params;
      const patchData = req.body;
      
      // Validate that at least one field is provided
      if (Object.keys(patchData).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'At least one field must be provided for update'
        });
      }
      
      const updatedBlog = await Blog.patch(id, patchData);
      
      res.json({
        success: true,
        message: 'Blog updated successfully',
        data: updatedBlog
      });
    } catch (error) {
      if (error.message === 'Blog not found') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      
      if (error.message.includes('already exists')) {
        return res.status(409).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Error updating blog',
        error: error.message
      });
    }
  }

  // Delete blog
  async deleteBlog(req, res) {
    try {
      const { id } = req.params;
      
      const deletedBlog = await Blog.delete(id);
      
      res.json({
        success: true,
        message: 'Blog deleted successfully',
        data: deletedBlog
      });
    } catch (error) {
      if (error.message === 'Blog not found') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Error deleting blog',
        error: error.message
      });
    }
  }

  // Get blog by slug
  async getBlogBySlug(req, res) {
    try {
      const { slug } = req.params;
      const blog = await Blog.getBySlug(slug);
      
      if (!blog) {
        return res.status(404).json({
          success: false,
          message: 'Blog not found'
        });
      }
      
      res.json({
        success: true,
        data: blog
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching blog',
        error: error.message
      });
    }
  }

  // Get blog by ID
  async getBlogById(req, res) {
    try {
      const { id } = req.params;
      const blog = await Blog.getById(id);
      
      if (!blog) {
        return res.status(404).json({
          success: false,
          message: 'Blog not found'
        });
      }
      
      res.json({
        success: true,
        data: blog
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching blog',
        error: error.message
      });
    }
  }

  // Search blogs
  async searchBlogs(req, res) {
    try {
      const { q } = req.query;
      
      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Query parameter "q" is required'
        });
      }
      
      const results = await Blog.search(q);
      
      res.json({
        success: true,
        query: q,
        count: results.length,
        data: results.map(blog => ({
          id: blog.id,
          title: blog.title,
          slug: blog.slug,
          excerpt: blog.excerpt,
          author: blog.author,
          publishedAt: blog.publishedAt,
          tags: blog.tags
        }))
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error searching blogs',
        error: error.message
      });
    }
  }

  // Get blogs by tag
  async getBlogsByTag(req, res) {
    try {
      const { tag } = req.params;
      const blogs = await Blog.getByTag(tag);
      
      res.json({
        success: true,
        tag,
        count: blogs.length,
        data: blogs.map(blog => ({
          id: blog.id,
          title: blog.title,
          slug: blog.slug,
          excerpt: blog.excerpt,
          author: blog.author,
          publishedAt: blog.publishedAt,
          tags: blog.tags
        }))
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching blogs by tag',
        error: error.message
      });
    }
  }

  // Get blogs by author
  async getBlogsByAuthor(req, res) {
    try {
      const { author } = req.params;
      const blogs = await Blog.getByAuthor(author);
      
      res.json({
        success: true,
        author,
        count: blogs.length,
        data: blogs.map(blog => ({
          id: blog.id,
          title: blog.title,
          slug: blog.slug,
          excerpt: blog.excerpt,
          author: blog.author,
          publishedAt: blog.publishedAt,
          tags: blog.tags
        }))
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching blogs by author',
        error: error.message
      });
    }
  }

  // Get all tags
  async getAllTags(req, res) {
    try {
      const tags = await Blog.getAllTags();
      
      res.json({
        success: true,
        count: tags.length,
        data: tags
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching tags',
        error: error.message
      });
    }
  }

  // Get all authors
  async getAllAuthors(req, res) {
    try {
      const authors = await Blog.getAllAuthors();
      
      res.json({
        success: true,
        count: authors.length,
        data: authors
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching authors',
        error: error.message
      });
    }
  }
}

module.exports = new BlogController(); 