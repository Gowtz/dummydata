require('dotenv').config();
const { pool } = require('../config/database');
const fs = require('fs');
const path = require('path');

async function seedDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🌱 Seeding PostgreSQL database...');
    
    // Read blog data from JSON file
    const blogsPath = path.join(__dirname, '../data/blogs.json');
    const blogsData = JSON.parse(fs.readFileSync(blogsPath, 'utf8'));
    
    // Extract the blogs array from the JSON structure
    const blogs = blogsData.blogs || blogsData;
    
    console.log(`📝 Found ${blogs.length} blogs to seed`);
    
    // Clear existing data
    await client.query('DELETE FROM blog_tags');
    await client.query('DELETE FROM blogs');
    await client.query('DELETE FROM tags');
    
    console.log('🧹 Cleared existing data');
    
    // Insert blogs
    for (const blog of blogs) {
      // Generate slug if not provided
      if (!blog.slug) {
        blog.slug = generateSlug(blog.title);
      }
      
      // Insert blog
      const blogResult = await client.query(`
        INSERT INTO blogs (title, slug, content, excerpt, author, published_at) 
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id
      `, [
        blog.title,
        blog.slug,
        blog.content,
        blog.excerpt || blog.title,
        blog.author || 'Anonymous',
        blog.publishedAt || new Date().toISOString()
      ]);
      
      const blogId = blogResult.rows[0].id;
      
      // Insert tags if provided
      if (blog.tags && blog.tags.length > 0) {
        for (const tagName of blog.tags) {
          // Insert or get tag
          let tagResult = await client.query('SELECT id FROM tags WHERE name = $1', [tagName]);
          let tagId;
          
          if (tagResult.rows.length > 0) {
            tagId = tagResult.rows[0].id;
          } else {
            const insertTagResult = await client.query('INSERT INTO tags (name) VALUES ($1) RETURNING id', [tagName]);
            tagId = insertTagResult.rows[0].id;
          }
          
          // Insert blog-tag relationship
          await client.query(
            'INSERT INTO blog_tags (blog_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [blogId, tagId]
          );
        }
      }
      
      console.log(`✅ Seeded blog: "${blog.title}"`);
    }
    
    // Get final counts
    const blogsCount = await client.query('SELECT COUNT(*) as count FROM blogs');
    const tagsCount = await client.query('SELECT COUNT(*) as count FROM tags');
    const blogTagsCount = await client.query('SELECT COUNT(*) as count FROM blog_tags');
    
    console.log('\n📊 Database seeding completed!');
    console.log(`   - ${blogsCount.rows[0].count} blogs`);
    console.log(`   - ${tagsCount.rows[0].count} tags`);
    console.log(`   - ${blogTagsCount.rows[0].count} blog-tag relationships`);
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Generate slug from title
function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim('-');
}

// Run if called directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('🎉 Database seeding completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Database seeding failed:', error);
      process.exit(1);
    });
}

module.exports = seedDatabase; 