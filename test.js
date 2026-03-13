const mysql = require('mysql2/promise');
require('dotenv').config();

async function createDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            port: 3307,
            user: 'root',
            password: ''
        });

        await connection.query(`CREATE DATABASE IF NOT EXISTS trimurti_computers;`);
        console.log("✅ Database 'trimurti_computers' is ready!");

        await connection.end();
    } catch (err) {
        console.error("❌ Connection failed. Is XAMPP MySQL running on 3307?");
        console.error("Error details:", err.message);
    }
}

createDatabase();