
import postgres from 'postgres';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.error("DATABASE_URL is not defined in .env");
    process.exit(1);
}

const client = postgres(connectionString, { prepare: false });

async function runAudit() {
    try {
        const leadId = 'LEAD-20260307-003';
        const callId = 'CALL-TEST-' + Date.now();

        console.log("--- DB AUDIT START ---");

        // 1. Check if lead exists
        const [lead] = await client`SELECT id FROM leads WHERE id = ${leadId}`;
        if (lead) {
            console.log(`[OK] Lead ${leadId} exists in the 'leads' table.`);
        } else {
            console.log(`[ERROR] Lead ${leadId} DOES NOT EXIST in the 'leads' table.`);
        }

        // 2. Inspect table schema
        console.log("\n--- TABLE SCHEMA INSPECTION (call_records) ---");
        const columnsInfo = await client`
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns
            WHERE table_name = 'call_records'
            ORDER BY column_name;
        `;
        console.table(columnsInfo);

        // 3. Try the failing insert in a transaction
        console.log("\n--- ATTEMPTING FAILING INSERT (with rollback) ---");
        try {
            await client.begin(async (tx) => {
                const status = 'queued';
                const createdAt = new Date().toISOString();

                // Exact query structure from user report
                await tx`
                    insert into "call_records"
                    ("id", "session_id", "lead_id", "bolna_call_id", "status", "duration_seconds", "recording_url", "summary", "transcript", "created_at", "ended_at")
                    values (${callId}, default, ${leadId}, default, ${status}, default, default, default, default, ${createdAt}, default)
                `;

                console.log("[WAIT] Insert unexpectedly succeeded?");
                throw new Error("Rollback intentionally");
            });
        } catch (e: any) {
            if (e.message === "Rollback intentionally") {
                console.log("[OK] Transaction rolled back as expected.");
            } else {
                console.log("[CAUGHT ERROR] Exact failure message:");
                console.error("  - Message:", e.message);
                console.error("  - Code:", e.code);
                console.error("  - Detail:", e.detail);
                console.error("  - Hint:", e.hint);
            }
        }

        console.log("\n--- DB AUDIT END ---");

    } catch (error) {
        console.error("Audit script fatal error:", error);
    } finally {
        await client.end();
    }
}

runAudit();
