
import postgres from 'postgres';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.error("DATABASE_URL is not defined in .env");
    process.exit(1);
}

const sql = postgres(connectionString, { prepare: false });

async function inspectTable() {
    try {
        console.log("--- TABLE SCHEMA INSPECTION (call_sessions) ---");
        const columnsInfo = await sql`
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns
            WHERE table_name = 'call_sessions'
            ORDER BY ordinal_position;
        `;

        console.table(columnsInfo);

    } catch (error) {
        console.error("Inspection fatal error:", error);
    } finally {
        await sql.end();
    }
}

inspectTable();
