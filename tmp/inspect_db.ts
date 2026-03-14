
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
        console.log("--- TABLE SCHEMA INSPECTION (conversation_messages) ---");
        const columnsInfo = await sql`
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns
            WHERE table_name = 'conversation_messages'
            ORDER BY ordinal_position;
        `;

        if (columnsInfo.length === 0) {
            console.log("Table 'conversation_messages' not found in information_schema.");
        } else {
            console.table(columnsInfo);
        }

    } catch (error) {
        console.error("Inspection fatal error:", error);
    } finally {
        await sql.end();
    }
}

inspectTable();
