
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
        console.log("--- FOREIGN KEY INSPECTION (conversation_messages) ---");
        const fks = await sql`
            SELECT
                kcu.column_name, 
                ccu.table_name AS foreign_table_name,
                ccu.column_name AS foreign_column_name 
            FROM 
                information_schema.table_constraints AS tc 
                JOIN information_schema.key_column_usage AS kcu
                  ON tc.constraint_name = kcu.constraint_name
                  AND tc.table_schema = kcu.table_schema
                JOIN information_schema.constraint_column_usage AS ccu
                  ON ccu.constraint_name = tc.constraint_name
                  AND ccu.table_schema = tc.table_schema
            WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_name='conversation_messages';
        `;

        console.table(fks);

    } catch (error) {
        console.error("Inspection fatal error:", error);
    } finally {
        await sql.end();
    }
}

inspectTable();
