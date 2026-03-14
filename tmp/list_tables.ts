
import postgres from 'postgres';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.error("DATABASE_URL is not defined in .env");
    process.exit(1);
}

const sql = postgres(connectionString, { prepare: false });

async function listTables() {
    try {
        console.log("--- PUBLIC TABLES LIST ---");
        const tables = await sql`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name;
        `;
        console.table(tables);

    } catch (error) {
        console.error("Fatal error:", error);
    } finally {
        await sql.end();
    }
}

listTables();
