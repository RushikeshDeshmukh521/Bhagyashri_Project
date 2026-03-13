const mysql = require('mysql2/promise');
require('dotenv').config();

const coursesToInsert = [
    {
        title: 'Full Stack Web Development Bootcamp',
        description: 'Master frontend and backend technologies including React, Node.js, Express, and MongoDB. Build real-world projects from scratch.',
        category: 'Development',
        price: 25000.00,
        thumbnail_url: '/uploads/default-course.jpg', // Placeholder since real images may not exist
        is_free: false,
        duration: '6 Months',
        certificate: 'Professional Full Stack Developer Certificate'
    },
    {
        title: 'Data Science and Machine Learning A-Z',
        description: 'Learn Python, Data Analysis, Machine Learning, and Deep Learning using Pandas, NumPy, Scikit-Learn, and TensorFlow.',
        category: 'Data Science',
        price: 30000.00,
        thumbnail_url: '/uploads/default-course.jpg',
        is_free: false,
        duration: '8 Months',
        certificate: 'Advanced Data Scientist Certification'
    },
    {
        title: 'Complete Digital Marketing Course',
        description: 'Master SEO, Social Media Marketing, Google Ads, and Content Strategy to grow any business online.',
        category: 'Marketing',
        price: 15000.00,
        thumbnail_url: '/uploads/default-course.jpg',
        is_free: false,
        duration: '3 Months',
        certificate: 'Digital Marketing Expert Certificate'
    },
    {
        title: 'UI/UX Design Masterclass',
        description: 'Learn design principles, wireframing, prototyping, and UI/UX best practices using Figma and Adobe XD.',
        category: 'Design',
        price: 18000.00,
        thumbnail_url: '/uploads/default-course.jpg',
        is_free: false,
        duration: '4 Months',
        certificate: 'Certified UI/UX Designer'
    },
    {
        title: 'AWS Cloud Computing Certification',
        description: 'Prepare for the AWS Certified Solutions Architect exam. Learn core AWS services, architecture best practices, and security.',
        category: 'IT & Cloud',
        price: 22000.00,
        thumbnail_url: '/uploads/default-course.jpg',
        is_free: false,
        duration: '5 Months',
        certificate: 'AWS Solutions Architect Associate'
    },
    {
        title: 'Python for Beginners',
        description: 'Start your programming journey with Python. Learn syntax, data structures, functions, and basic scripting.',
        category: 'Development',
        price: 0.00,
        thumbnail_url: '/uploads/default-course.jpg',
        is_free: true,
        duration: '1 Month',
        certificate: 'Certificate of Completion: Python Basics'
    },
    {
        title: 'Financial Analysis & Investment Banking',
        description: 'Learn financial modeling, valuation techniques, and investment strategies from industry experts.',
        category: 'Business',
        price: 28000.00,
        thumbnail_url: '/uploads/default-course.jpg',
        is_free: false,
        duration: '6 Months',
        certificate: 'Financial Analyst Certification'
    },
    {
        title: 'Cybersecurity Fundamentals',
        description: 'Understand the basics of network security, ethical hacking, cryptography, and risk management.',
        category: 'IT & Cloud',
        price: 20000.00,
        thumbnail_url: '/uploads/default-course.jpg',
        is_free: false,
        duration: '4 Months',
        certificate: 'Foundations of Cybersecurity Certificate'
    },
    {
        title: 'English Communication Skills',
        description: 'Improve your spoken and written English. Focus on grammar, vocabulary, pronunciation, and professional correspondence.',
        category: 'Language',
        price: 8000.00,
        thumbnail_url: '/uploads/default-course.jpg',
        is_free: false,
        duration: '2 Months',
        certificate: 'Certificate of Proficiency in English'
    },
    {
        title: 'Introduction to Artificial Intelligence',
        description: 'Explore the history, concepts, and applications of AI. Learn about neural networks, natural language processing, and computer vision.',
        category: 'Data Science',
        price: 0.00,
        thumbnail_url: '/uploads/default-course.jpg',
        is_free: true,
        duration: '6 Weeks',
        certificate: 'AI Fundamentals Certificate'
    },
    {
        title: 'Mobile App Development with Flutter',
        description: 'Build cross-platform mobile apps for iOS and Android using Flutter and Dart. Learn state management and API integration.',
        category: 'Development',
        price: 24000.00,
        thumbnail_url: '/uploads/default-course.jpg',
        is_free: false,
        duration: '5 Months',
        certificate: 'Flutter Mobile Developer Certificate'
    },
    {
        title: 'SQL Database Management',
        description: 'Learn SQL querying, database design, normalization, and optimization using MySQL and PostgreSQL.',
        category: 'IT & Cloud',
        price: 12000.00,
        thumbnail_url: '/uploads/default-course.jpg',
        is_free: false,
        duration: '2 Months',
        certificate: 'Database Specialist Certification'
    }
];

async function migrateAndSeed() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('📦 Connected to MySQL database...');

        // 1. Alter Courses table to add duration and certificate
        try {
            await connection.query(`
                ALTER TABLE Courses 
                ADD COLUMN duration VARCHAR(100) DEFAULT 'Not Specified',
                ADD COLUMN certificate VARCHAR(255) DEFAULT 'Not Available'
            `);
            console.log('✅ Altered Courses table to add duration and certificate columns.');
        } catch (alterError) {
            if (alterError.code === 'ER_DUP_FIELDNAME') {
                console.log('⚠️ Columns already exist, skipping alter table.');
            } else {
                throw alterError;
            }
        }

        // 2. Insert new courses
        for (const course of coursesToInsert) {
            const [result] = await connection.query(`
                INSERT INTO Courses (title, description, category, price, thumbnail_url, is_free, duration, certificate)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                course.title,
                course.description,
                course.category,
                course.price,
                course.thumbnail_url,
                course.is_free,
                course.duration,
                course.certificate
            ]);

            // Add a mock batch so the course is fully explorable (enrollable)
            await connection.query(`
                INSERT INTO Batches (course_id, batch_name, year, teacher, language, pdf_url, video_url)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `, [
                result.insertId,
                'Alpha Batch',
                new Date().getFullYear(),
                'Expert Instructor',
                'English',
                '/uploads/pdfs/sample.pdf',
                'https://youtube.com/watch?v=sample'
            ]);
        }
        console.log('✅ Inserted 12 new courses with associated mock batches.');

        console.log('\n🎉 Migration and seeding completed successfully!');

    } catch (error) {
        console.error('❌ Migration failed:', error);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

migrateAndSeed();
