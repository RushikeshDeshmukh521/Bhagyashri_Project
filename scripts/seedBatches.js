const db = require('../config/db');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

async function seedBatches() {
    try {
        console.log('🚀 Starting batch seeding...\n');

        // Clear existing batches
        await db.query('DELETE FROM batches');
        console.log('🗑️  Cleared existing batches\n');

        // Fetch all courses
        const [courses] = await db.query('SELECT id, title FROM courses ORDER BY id');
        console.log(`📚 Found ${courses.length} courses\n`);

        const currentYear = new Date().getFullYear();

        for (const course of courses) {
            // Create a regular batch for each course
            const batchName = `Regular Batch ${currentYear}`;
            const teacher = "Senior Faculty";
            const language = "Hindi/English";
            
            await db.query(
                'INSERT INTO batches (course_id, batch_name, year, teacher, language) VALUES (?, ?, ?, ?, ?)',
                [course.id, batchName, currentYear, teacher, language]
            );
            
            console.log(`  ✅ ${course.title} → ${batchName} created`);
        }

        const [countResult] = await db.query('SELECT COUNT(*) as count FROM batches');
        console.log(`\n🎉 Done! Total batches seeded: ${countResult[0].count}`);
        process.exit(0);
    } catch (e) {
        console.error('❌ Error:', e.message);
        process.exit(1);
    }
}

seedBatches();
