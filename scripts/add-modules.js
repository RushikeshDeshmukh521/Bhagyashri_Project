const mysql = require('mysql2/promise');
require('dotenv').config();

async function addModulesTables() {
    let connection;

    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('📦 Connected to database...');

        // 1. Create CourseModules Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS CourseModules (
                id INT PRIMARY KEY AUTO_INCREMENT,
                course_id INT NOT NULL,
                title VARCHAR(255) NOT NULL,
                order_index INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (course_id) REFERENCES Courses(id) ON DELETE CASCADE
            )
        `);
        console.log('✅ CourseModules table created/verified');

        // 2. Create StudentProgress Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS StudentProgress (
                id INT PRIMARY KEY AUTO_INCREMENT,
                student_id INT NOT NULL,
                module_id INT NOT NULL,
                completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (student_id) REFERENCES Students(id) ON DELETE CASCADE,
                FOREIGN KEY (module_id) REFERENCES CourseModules(id) ON DELETE CASCADE,
                UNIQUE KEY unique_progress (student_id, module_id)
            )
        `);
        console.log('✅ StudentProgress table created/verified');

        // 3. Check if modules already exist to avoid duplicating seed data
        const [existingModules] = await connection.query('SELECT COUNT(*) as count FROM CourseModules');

        if (existingModules[0].count === 0) {
            console.log('🌱 Seeding initial dummy modules for existing courses...');

            // Get all existing courses
            const [courses] = await connection.query('SELECT id FROM Courses');

            for (const course of courses) {
                const modules = [
                    [course.id, 'Introduction & Course Overview', 1],
                    [course.id, 'Core Concepts & Fundamentals', 2],
                    [course.id, 'Advanced Topics & Application', 3],
                    [course.id, 'Practice Problems & Quizzes', 4],
                    [course.id, 'Final Assessment', 5]
                ];

                await connection.query(
                    'INSERT INTO CourseModules (course_id, title, order_index) VALUES ?',
                    [modules]
                );
            }
            console.log('✅ Modules seeded for all courses');
        } else {
            console.log('ℹ️ Modules already exist, skipping seed.');
        }

        console.log('\n🎉 Module migration completed successfully!');

    } catch (error) {
        console.error('❌ Migration failed:', error);
        throw error;
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

addModulesTables()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
