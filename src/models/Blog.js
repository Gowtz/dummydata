const { pool } = require('../config/database');

class Blog {
  // Get all blogs with tags
  async getAll() {
    try {
      const query = `
        SELECT 
          b.id,
          b.title,
          b.slug,
          b.content,
          b.excerpt,
          b.author,
          b.published_at as "publishedAt",
          b.created_at as "createdAt",
          b.updated_at as "updatedAt",
          ARRAY_AGG(t.name) FILTER (WHERE t.name IS NOT NULL) as tags
        FROM blogs b
        LEFT JOIN blog_tags bt ON b.id = bt.blog_id
        LEFT JOIN tags t ON bt.tag_id = t.id
        GROUP BY b.id, b.title, b.slug, b.content, b.excerpt, b.author, b.published_at, b.created_at, b.updated_at
        ORDER BY b.published_at DESC
      `;

      const result = await pool.query(query);
      return result.rows.map(row => ({
        ...row,
        tags: row.tags || []
      }));
    } catch (error) {
      throw error;
    }
  }

  // Get blog by slug
  async getBySlug(slug) {
    try {
      const query = `
        SELECT 
          b.id,
          b.title,
          b.slug,
          b.content,
          b.excerpt,
          b.author,
          b.published_at as "publishedAt",
          b.created_at as "createdAt",
          b.updated_at as "updatedAt",
          ARRAY_AGG(t.name) FILTER (WHERE t.name IS NOT NULL) as tags
        FROM blogs b
        LEFT JOIN blog_tags bt ON b.id = bt.blog_id
        LEFT JOIN tags t ON bt.tag_id = t.id
        WHERE b.slug = $1
        GROUP BY b.id, b.title, b.slug, b.content, b.excerpt, b.author, b.published_at, b.created_at, b.updated_at
      `;

      const result = await pool.query(query, [slug]);
      
      if (result.rows.length === 0) {
        return null;
      }

      const blog = result.rows[0];
      return {
        ...blog,
        tags: blog.tags || []
      };
    } catch (error) {
      throw error;
    }
  }

  // Get blog by ID
  async getById(id) {
    try {
      const query = `
        SELECT 
          b.id,
          b.title,
          b.slug,
          b.content,
          b.excerpt,
          b.author,
          b.published_at as "publishedAt",
          b.created_at as "createdAt",
          b.updated_at as "updatedAt",
          ARRAY_AGG(t.name) FILTER (WHERE t.name IS NOT NULL) as tags
        FROM blogs b
        LEFT JOIN blog_tags bt ON b.id = bt.blog_id
        LEFT JOIN tags t ON bt.tag_id = t.id
        WHERE b.id = $1
        GROUP BY b.id, b.title, b.slug, b.content, b.excerpt, b.author, b.published_at, b.created_at, b.updated_at
      `;

      const result = await pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }

      const blog = result.rows[0];
      return {
        ...blog,
        tags: blog.tags || []
      };
    } catch (error) {
      throw error;
    }
  }

  // Create new blog
  async create(blogData) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Generate slug if not provided
      if (!blogData.slug) {
        blogData.slug = this.generateSlug(blogData.title);
      }
      
      // Check if slug already exists
      const slugExists = await this.slugExists(blogData.slug);
      if (slugExists) {
        throw new Error('Blog with this slug already exists');
      }
      
      // Insert blog
      const insertBlogQuery = `
        INSERT INTO blogs (title, slug, content, excerpt, author, published_at) 
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id
      `;
      
      const blogResult = await client.query(insertBlogQuery, [
        blogData.title,
        blogData.slug,
        blogData.content || '',
        blogData.excerpt || blogData.title,
        blogData.author || 'Anonymous',
        blogData.publishedAt || new Date().toISOString()
      ]);
      
      const blogId = blogResult.rows[0].id;
      
      // Insert tags if provided
      if (blogData.tags && blogData.tags.length > 0) {
        await this.insertTagsForBlog(client, blogId, blogData.tags);
      }
      
      await client.query('COMMIT');
      
      // Return the created blog
      return await this.getById(blogId);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Update blog
  async update(id, updateData) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Check if blog exists
      const existingBlog = await this.getById(id);
      if (!existingBlog) {
        throw new Error('Blog not found');
      }
      
      // Check if new slug conflicts with existing blogs
      if (updateData.slug && updateData.slug !== existingBlog.slug) {
        const slugExists = await this.slugExists(updateData.slug, id);
        if (slugExists) {
          throw new Error('Blog with this slug already exists');
        }
      }
      
      // Update blog
      const updateQuery = `
        UPDATE blogs 
        SET title = $1, slug = $2, content = $3, excerpt = $4, author = $5, updated_at = CURRENT_TIMESTAMP
        WHERE id = $6
      `;
      
      await client.query(updateQuery, [
        updateData.title,
        updateData.slug || existingBlog.slug,
        updateData.content,
        updateData.excerpt || existingBlog.excerpt,
        updateData.author || existingBlog.author,
        id
      ]);
      
      // Update tags if provided
      if (updateData.tags) {
        // Remove existing tags
        await client.query('DELETE FROM blog_tags WHERE blog_id = $1', [id]);
        
        // Insert new tags
        await this.insertTagsForBlog(client, id, updateData.tags);
      }
      
      await client.query('COMMIT');
      
      // Return the updated blog
      return await this.getById(id);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Patch blog (partial update)
  async patch(id, patchData) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Check if blog exists
      const existingBlog = await this.getById(id);
      if (!existingBlog) {
        throw new Error('Blog not found');
      }
      
      // Check if new slug conflicts with existing blogs
      if (patchData.slug && patchData.slug !== existingBlog.slug) {
        const slugExists = await this.slugExists(patchData.slug, id);
        if (slugExists) {
          throw new Error('Blog with this slug already exists');
        }
      }
      
      // Build dynamic update query
      const updateFields = [];
      const updateValues = [];
      let paramCount = 1;
      
      if (patchData.title) {
        updateFields.push(`title = $${paramCount++}`);
        updateValues.push(patchData.title);
      }
      if (patchData.slug) {
        updateFields.push(`slug = $${paramCount++}`);
        updateValues.push(patchData.slug);
      }
      if (patchData.content) {
        updateFields.push(`content = $${paramCount++}`);
        updateValues.push(patchData.content);
      }
      if (patchData.excerpt) {
        updateFields.push(`excerpt = $${paramCount++}`);
        updateValues.push(patchData.excerpt);
      }
      if (patchData.author) {
        updateFields.push(`author = $${paramCount++}`);
        updateValues.push(patchData.author);
      }
      
      if (updateFields.length > 0) {
        updateFields.push('updated_at = CURRENT_TIMESTAMP');
        updateValues.push(id);
        
        const updateQuery = `
          UPDATE blogs 
          SET ${updateFields.join(', ')}
          WHERE id = $${paramCount}
        `;
        
        await client.query(updateQuery, updateValues);
      }
      
      // Update tags if provided
      if (patchData.tags) {
        // Remove existing tags
        await client.query('DELETE FROM blog_tags WHERE blog_id = $1', [id]);
        
        // Insert new tags
        await this.insertTagsForBlog(client, id, patchData.tags);
      }
      
      await client.query('COMMIT');
      
      // Return the updated blog
      return await this.getById(id);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Delete blog
  async delete(id) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get the blog before deleting
      const blog = await this.getById(id);
      if (!blog) {
        throw new Error('Blog not found');
      }
      
      // Delete the blog (cascade will handle blog_tags)
      await client.query('DELETE FROM blogs WHERE id = $1', [id]);
      
      await client.query('COMMIT');
      return blog;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Helper method to insert tags for a blog
  async insertTagsForBlog(client, blogId, tags) {
    for (const tagName of tags) {
      // Insert or get tag
      let tagResult = await client.query('SELECT id FROM tags WHERE name = $1', [tagName]);
      let tagId;
      
      if (tagResult.rows.length > 0) {
        tagId = tagResult.rows[0].id;
      } else {
        const insertTagResult = await client.query('INSERT INTO tags (name) VALUES ($1) RETURNING id', [tagName]);
        tagId = insertTagResult.rows[0].id;
      }
      
      // Insert blog-tag relationship (ignore if already exists)
      await client.query(
        'INSERT INTO blog_tags (blog_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [blogId, tagId]
      );
    }
  }

  // Generate slug from title
  generateSlug(title) {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
  }

  // Check if slug exists
  async slugExists(slug, excludeId = null) {
    try {
      let query = 'SELECT id FROM blogs WHERE slug = $1';
      let params = [slug];
      
      if (excludeId) {
        query += ' AND id != $2';
        params.push(excludeId);
      }
      
      const result = await pool.query(query, params);
      return result.rows.length > 0;
    } catch (error) {
      throw error;
    }
  }

  // Search blogs
  async search(query) {
    try {
      const searchTerm = `%${query}%`;
      const searchQuery = `
        SELECT 
          b.id,
          b.title,
          b.slug,
          b.content,
          b.excerpt,
          b.author,
          b.published_at as "publishedAt",
          b.created_at as "createdAt",
          b.updated_at as "updatedAt",
          ARRAY_AGG(t.name) FILTER (WHERE t.name IS NOT NULL) as tags
        FROM blogs b
        LEFT JOIN blog_tags bt ON b.id = bt.blog_id
        LEFT JOIN tags t ON bt.tag_id = t.id
        WHERE b.title ILIKE $1 OR b.content ILIKE $2 OR b.excerpt ILIKE $3 OR t.name ILIKE $4
        GROUP BY b.id, b.title, b.slug, b.content, b.excerpt, b.author, b.published_at, b.created_at, b.updated_at
        ORDER BY b.published_at DESC
      `;

      const result = await pool.query(searchQuery, [searchTerm, searchTerm, searchTerm, searchTerm]);
      
      return result.rows.map(row => ({
        ...row,
        tags: row.tags || []
      }));
    } catch (error) {
      throw error;
    }
  }

  // Get blogs by tag
  async getByTag(tag) {
    try {
      const query = `
        SELECT 
          b.id,
          b.title,
          b.slug,
          b.content,
          b.excerpt,
          b.author,
          b.published_at as "publishedAt",
          b.created_at as "createdAt",
          b.updated_at as "updatedAt",
          ARRAY_AGG(t.name) FILTER (WHERE t.name IS NOT NULL) as tags
        FROM blogs b
        INNER JOIN blog_tags bt ON b.id = bt.blog_id
        INNER JOIN tags t ON bt.tag_id = t.id
        WHERE t.name = $1
        GROUP BY b.id, b.title, b.slug, b.content, b.excerpt, b.author, b.published_at, b.created_at, b.updated_at
        ORDER BY b.published_at DESC
      `;

      const result = await pool.query(query, [tag]);
      
      return result.rows.map(row => ({
        ...row,
        tags: row.tags || []
      }));
    } catch (error) {
      throw error;
    }
  }

  // Get blogs by author
  async getByAuthor(author) {
    try {
      const query = `
        SELECT 
          b.id,
          b.title,
          b.slug,
          b.content,
          b.excerpt,
          b.author,
          b.published_at as "publishedAt",
          b.created_at as "createdAt",
          b.updated_at as "updatedAt",
          ARRAY_AGG(t.name) FILTER (WHERE t.name IS NOT NULL) as tags
        FROM blogs b
        LEFT JOIN blog_tags bt ON b.id = bt.blog_id
        LEFT JOIN tags t ON bt.tag_id = t.id
        WHERE b.author ILIKE $1
        GROUP BY b.id, b.title, b.slug, b.content, b.excerpt, b.author, b.published_at, b.created_at, b.updated_at
        ORDER BY b.published_at DESC
      `;

      const result = await pool.query(query, [`%${author}%`]);
      
      return result.rows.map(row => ({
        ...row,
        tags: row.tags || []
      }));
    } catch (error) {
      throw error;
    }
  }

  // Get paginated blogs
  async getPaginated(page = 1, limit = 10) {
    try {
      const offset = (page - 1) * limit;
      
      const query = `
        SELECT 
          b.id,
          b.title,
          b.slug,
          b.content,
          b.excerpt,
          b.author,
          b.published_at as "publishedAt",
          b.created_at as "createdAt",
          b.updated_at as "updatedAt",
          ARRAY_AGG(t.name) FILTER (WHERE t.name IS NOT NULL) as tags
        FROM blogs b
        LEFT JOIN blog_tags bt ON b.id = bt.blog_id
        LEFT JOIN tags t ON bt.tag_id = t.id
        GROUP BY b.id, b.title, b.slug, b.content, b.excerpt, b.author, b.published_at, b.created_at, b.updated_at
        ORDER BY b.published_at DESC
        LIMIT $1 OFFSET $2
      `;

      // Get total count
      const countResult = await pool.query('SELECT COUNT(*) as total FROM blogs');
      const total = parseInt(countResult.rows[0].total);

      // Get paginated results
      const result = await pool.query(query, [limit, offset]);
      
      const blogs = result.rows.map(row => ({
        ...row,
        tags: row.tags || []
      }));

      return {
        blogs,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
          hasNext: offset + limit < total,
          hasPrev: page > 1
        }
      };
    } catch (error) {
      throw error;
    }
  }

  // Get all tags
  async getAllTags() {
    try {
      const query = 'SELECT name FROM tags ORDER BY name';
      const result = await pool.query(query);
      return result.rows.map(row => row.name);
    } catch (error) {
      throw error;
    }
  }

  // Get all authors
  async getAllAuthors() {
    try {
      const query = 'SELECT DISTINCT author FROM blogs ORDER BY author';
      const result = await pool.query(query);
      return result.rows.map(row => row.author);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new Blog(); 