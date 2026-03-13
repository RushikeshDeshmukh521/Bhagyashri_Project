const mysql = require('mysql2/promise');
require('dotenv').config();

async function createDatabase() {
    // We connect without a database name first
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: 3307,
        user: 'root',
        password: ''
    });

    try {
        await connection.query(`CREATE DATABASE IF NOT EXISTS trimurti_computers;`);
        console.log("✅ Database 'trimurti_computers' created or already exists!");
    } catch (err) {
        console.error("❌ Error creating database:", err.message);
    } finally {
        await connection.end();
        process.exit();
    }
}

createDatabase();