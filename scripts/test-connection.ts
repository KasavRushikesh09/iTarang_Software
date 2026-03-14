
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.error("DATABASE_URL is not defined in .env");
    process.exit(1);
}

const client = postgres(connectionString, { prepare: false });
const db = drizzle(client);

async function testConnection() {
    try {
        console.log("Attempting to connect to the database...");
        const result = await client`SELECT COUNT(*) as user_count FROM users`;
        console.log("Successfully connected to the database!");
        console.log("Current user count in 'users' table:", result[0].user_count);
    } catch (error) {
        if (error.code === '42P01') {
            console.log("Connection successful, but 'users' table does not exist yet.");
        } else {
            console.error("Failed to connect to the database:", error);
        }
    } finally {
        await client.end();
    }
}

testConnection();
