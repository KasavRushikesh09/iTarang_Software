
import postgres from 'postgres';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.error("DATABASE_URL is not defined in .env");
    process.exit(1);
}

const sql = postgres(connectionString, { prepare: false });

async function fixCallRecords() {
    try {
        console.log("--- STARTING MINIMUM ADDITIVE FIX FOR 'call_records' ---");

        // 1. Verify missing columns (safety check)
        const columns = await sql`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'call_records'
        `;
        const colNames = columns.map(c => c.column_name);

        const columnsToAdd = [
            { name: 'bolna_call_id', type: 'varchar(255)' },
            { name: 'status', type: 'text', default: "'queued'" },
            { name: 'duration_seconds', type: 'integer' },
            { name: 'ended_at', type: 'timestamp with time zone' }
        ];

        for (const col of columnsToAdd) {
            if (colNames.includes(col.name)) {
                console.log(`[SKIP] Column '${col.name}' already exists.`);
            } else {
                console.log(`[APPLY] Adding column '${col.name}'...`);
                await sql.unsafe(`ALTER TABLE "call_records" ADD COLUMN "${col.name}" ${col.type} ${col.default ? 'DEFAULT ' + col.default : ''}`);
            }
        }

        console.log("\n--- VERIFYING CHANGES ---");
        const updatedColumns = await sql`
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns 
            WHERE table_name = 'call_records'
            ORDER BY column_name;
        `;
        console.table(updatedColumns);

        console.log("\n--- RE-TESTING INSERT (DRY RUN) ---");
        try {
            await sql.begin(async (tx) => {
                const testId = 'FIX-TEST-' + Date.now();
                const leadId = 'LEAD-20260307-003';
                const status = 'queued';
                const now = new Date().toISOString();

                await tx`
                    insert into "call_records"
                    ("id", "session_id", "lead_id", "bolna_call_id", "status", "duration_seconds", "recording_url", "summary", "transcript", "created_at", "ended_at")
                    values (${testId}, default, ${leadId}, default, ${status}, default, default, default, default, ${now}, default)
                `;
                console.log("[SUCCESS] Test insert succeeded!");
                throw new Error("Rollback"); // Keep it read-only
            });
        } catch (e: any) {
            if (e.message !== "Rollback") {
                console.error("[FAILURE] Test insert failed even after fix:", e.message);
            } else {
                console.log("[OK] Transaction rolled back. DB state preserved.");
            }
        }

        console.log("\n--- FIX COMPLETED SUCCESSFULLY ---");

    } catch (error) {
        console.error("Fix script failed:", error);
    } finally {
        await sql.end();
    }
}

fixCallRecords();
