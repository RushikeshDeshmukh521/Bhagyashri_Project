const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function initializeDatabase() {
  let connection;

  try {
    // Connect to MySQL server (without database)
    // Inside your dbInit.js file
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: 3307  // <--- ADD THIS LINE MANUALLY IF IT'S MISSING
    });

    console.log('📦 Connected to MySQL server...');

    // Create database if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    console.log(`✅ Database '${process.env.DB_NAME}' created/verified`);

    // Switch to the database
    await connection.query(`USE ${process.env.DB_NAME}`);

    // Create Students table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS Students (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(20),
        password_hash VARCHAR(255) NOT NULL,
        is_admin BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Students table created');

    // Create Courses table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS Courses (
        id INT PRIMARY KEY AUTO_INCREMENT,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(100) NOT NULL,
        price DECIMAL(10, 2) DEFAULT 0,
        thumbnail_url VARCHAR(500),
        is_free BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Courses table created');

    // Create Batches table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS Batches (
        id INT PRIMARY KEY AUTO_INCREMENT,
        course_id INT NOT NULL,
        batch_name VARCHAR(255) NOT NULL,
        year INT NOT NULL,
        teacher VARCHAR(255),
        language VARCHAR(50),
        pdf_url VARCHAR(500),
        video_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (course_id) REFERENCES Courses(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Batches table created');

    // Create Enrollments table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS Enrollments (
        id INT PRIMARY KEY AUTO_INCREMENT,
        student_id INT NOT NULL,
        batch_id INT NOT NULL,
        enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES Students(id) ON DELETE CASCADE,
        FOREIGN KEY (batch_id) REFERENCES Batches(id) ON DELETE CASCADE,
        UNIQUE KEY unique_enrollment (student_id, batch_id)
      )
    `);
    console.log('✅ Enrollments table created');

    // Create Reviews table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS Reviews (
        id INT PRIMARY KEY AUTO_INCREMENT,
        student_id INT NOT NULL,
        course_id INT NOT NULL,
        rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        review_text TEXT,
        status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
        admin_reply TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES Students(id) ON DELETE CASCADE,
        FOREIGN KEY (course_id) REFERENCES Courses(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Reviews table created');

    // Create CourseModules table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS coursemodules (
        id INT PRIMARY KEY AUTO_INCREMENT,
        course_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        order_index INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (course_id) REFERENCES Courses(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ CourseModules table created');

    // Create StudentProgress table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS studentprogress (
        id INT PRIMARY KEY AUTO_INCREMENT,
        student_id INT NOT NULL,
        module_id INT NOT NULL,
        completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES Students(id) ON DELETE CASCADE,
        FOREIGN KEY (module_id) REFERENCES coursemodules(id) ON DELETE CASCADE,
        UNIQUE KEY unique_progress (student_id, module_id)
      )
    `);
    console.log('✅ StudentProgress table created');

    // Create Orders table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS Orders (
        id INT PRIMARY KEY AUTO_INCREMENT,
        student_id INT NOT NULL,
        batch_id INT NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        payment_status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
        order_id VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES Students(id) ON DELETE CASCADE,
        FOREIGN KEY (batch_id) REFERENCES Batches(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Orders table created');

    // Create admin user if not exists
    const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
    await connection.query(`
      INSERT IGNORE INTO Students (name, email, password_hash, is_admin)
      VALUES ('Admin', ?, ?, TRUE)
    `, [process.env.ADMIN_EMAIL, hashedPassword]);
    console.log('✅ Admin user created/verified');

    console.log('✅ Database setup complete - no sample courses seeded');

    console.log('\n🎉 Database initialization completed successfully!');
    console.log('📧 Admin Email:', process.env.ADMIN_EMAIL);
    console.log('🔑 Admin Password:', process.env.ADMIN_PASSWORD);

  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run initialization
initializeDatabase()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
