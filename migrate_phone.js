const db = require('./config/db');

async function addPhoneColumn() {
    try {
        console.log('--- Migration: Adding phone column to Students table ---');

        // Check if column exists
        const [columns] = await db.query('SHOW COLUMNS FROM Students LIKE "phone"');

        if (columns.length === 0) {
            await db.query('ALTER TABLE Students ADD COLUMN phone VARCHAR(20) AFTER email');
            console.log('✅ Column "phone" added successfully.');
        } else {
            console.log('ℹ️ Column "phone" already exists.');
        }

        console.log('--- Migration completed ---');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

addPhoneColumn();
