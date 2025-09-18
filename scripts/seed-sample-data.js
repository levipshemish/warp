const database = require('../src/config/database');
const { users, posts } = require('../src/models/schema');
const bcrypt = require('bcryptjs');

async function seedSampleData() {
  try {
    console.log('🌱 Seeding sample data...');
    
    // Connect to database
    await database.connect();
    const db = database.getDb();
    
    // Create sample users
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const sampleUsers = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: hashedPassword,
        role: 'admin',
        isActive: true
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: hashedPassword,
        role: 'user',
        isActive: true
      },
      {
        name: 'Bob Johnson',
        email: 'bob@example.com',
        password: hashedPassword,
        role: 'user',
        isActive: true
      },
      {
        name: 'Alice Brown',
        email: 'alice@example.com',
        password: hashedPassword,
        role: 'user',
        isActive: false // One inactive user for testing
      }
    ];
    
    console.log('📝 Creating sample users...');
    
    // Check if users already exist
    const existingUsers = await db.select().from(users);
    
    if (existingUsers.length === 0) {
      const insertedUsers = await db.insert(users).values(sampleUsers).returning();
      console.log(`✅ Created ${insertedUsers.length} sample users`);
      
      // Create sample posts
      const samplePosts = [
        {
          title: 'Welcome to Warp CMS',
          content: 'This is our first post on the new Warp content management system. We\'re excited to share our thoughts and ideas with you!',
          authorId: insertedUsers[0].id,
          isPublished: true
        },
        {
          title: 'Getting Started with React',
          content: 'React is an amazing library for building user interfaces. In this post, we\'ll explore the basics of React development and how to create modern web applications.',
          authorId: insertedUsers[1].id,
          isPublished: true
        },
        {
          title: 'Database Design Best Practices',
          content: 'When designing databases, there are several key principles to keep in mind. This draft explores some advanced database design patterns.',
          authorId: insertedUsers[0].id,
          isPublished: false // Draft post
        },
        {
          title: 'The Future of Web Development',
          content: 'Technology evolves rapidly, and web development is no exception. Let\'s discuss emerging trends and what the future might hold.',
          authorId: insertedUsers[2].id,
          isPublished: true
        }
      ];
      
      console.log('📰 Creating sample posts...');
      const insertedPosts = await db.insert(posts).values(samplePosts).returning();
      console.log(`✅ Created ${insertedPosts.length} sample posts`);
      
    } else {
      console.log(`ℹ️  Found ${existingUsers.length} existing users, skipping user creation`);
    }
    
    // Display current data summary
    const totalUsers = await db.select().from(users);
    const totalPosts = await db.select().from(posts);
    
    console.log('\n📊 Database Summary:');
    console.log(`👥 Total Users: ${totalUsers.length}`);
    console.log(`📝 Total Posts: ${totalPosts.length}`);
    
    console.log('\n👥 Available Users for Post Creation:');
    const activeUsers = totalUsers.filter(user => user.isActive);
    activeUsers.forEach(user => {
      console.log(`  - ${user.name} (${user.email}) - ID: ${user.id}`);
    });
    
    console.log('\n🎉 Sample data seeding completed successfully!');
    console.log('💡 You can now test creating posts in the frontend using these users.');
    console.log('🔐 All sample users have password: "password123"');
    
  } catch (error) {
    console.error('❌ Error seeding sample data:', error);
  } finally {
    await database.disconnect();
    process.exit(0);
  }
}

// Run the seeder
seedSampleData();