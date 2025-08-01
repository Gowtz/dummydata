const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');

// GET all blogs (with optional pagination)
router.get('/', blogController.getAllBlogs);

// POST create new blog
router.post('/', blogController.createBlog);

// GET blog by ID
router.get('/:id', blogController.getBlogById);

// PUT update blog (full update)
router.put('/:id', blogController.updateBlog);

// PATCH update blog (partial update)
router.patch('/:id', blogController.patchBlog);

// DELETE blog
router.delete('/:id', blogController.deleteBlog);

// GET blog by slug (must come after /:id routes)
router.get('/slug/:slug', blogController.getBlogBySlug);

// GET search blogs
router.get('/search', blogController.searchBlogs);

// GET blogs by tag
router.get('/tag/:tag', blogController.getBlogsByTag);

// GET blogs by author
router.get('/author/:author', blogController.getBlogsByAuthor);

// GET all tags
router.get('/tags/all', blogController.getAllTags);

// GET all authors
router.get('/authors/all', blogController.getAllAuthors);

module.exports = router; 