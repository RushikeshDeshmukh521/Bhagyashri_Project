const mysql = require('mysql2/promise');
require('dotenv').config();

async function seedCourses() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'trimurti_computers',
        port: 3307
    });

    console.log('Connected to database...');

    const courses = [
        ['MS Office Complete Course', 'Master Microsoft Word, Excel, PowerPoint, and Outlook...', 'Office', 1999, '/uploads/default-course.jpg', false],
        ['Tally ERP 9 & TallyPrime', 'Complete Tally course covering accounting...', 'Tally', 2499, '/uploads/default-course.jpg', false],
        ['Advanced Excel & MIS', 'Learn advanced Excel with VLOOKUP, Pivot Tables...', 'Office', 1499, '/uploads/default-course.jpg', false],
        ['Web Design with HTML & CSS', 'Build beautiful responsive websites...', 'Web', 2999, '/uploads/default-course.jpg', false],
        ['Python Programming', 'Learn Python from basics to advanced...', 'Programming', 3499, '/uploads/default-course.jpg', false],
        ['Tally with GST (Free)', 'Introduction to Tally and GST concepts...', 'Tally', 0, '/uploads/default-course.jpg', true],
        ['Computer Basics (Free)', 'Free course covering computer fundamentals...', 'Office', 0, '/uploads/default-course.jpg', true],
        ['C & C++ Programming', 'Learn C and C++ programming from scratch...', 'Programming', 2999, '/uploads/default-course.jpg', false]
    ];

    // Note: Ensure your Table name matches. 
    // If dbInit.js created "courses" (lowercase), use lowercase here.
    for (const [title, description, category, price, thumbnail_url, is_free] of courses) {
        await connection.query(
            'INSERT INTO courses (title, description, category, price, thumbnail_url, is_free) VALUES (?, ?, ?, ?, ?, ?)',
            [title, description, category, price, thumbnail_url, is_free ? 1 : 0]
        );
        console.log('✅ Added:', title);
    }

    console.log('\n🎉 All courses seeded successfully!');
    await connection.end(); // Changed from conn.end()
}

seedCourses().catch(err => {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
});