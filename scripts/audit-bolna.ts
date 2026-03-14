
import * as dotenv from 'dotenv';
dotenv.config();

function testBolnaConfig() {
    const key = process.env.BOLNA_API_KEY;
    const id = process.env.BOLNA_AGENT_ID;
    const url = process.env.BOLNA_BASE_URL || 'https://api.bolna.ai';

    console.log("--- BOLNA CONFIG AUDIT ---");
    console.log(`API KEY: "${key}" (length: ${key?.length})`);
    console.log(`AGENT ID: "${id}" (length: ${id?.length})`);
    console.log(`BASE URL: "${url}" (length: ${url?.length})`);

    const fullUrl = `${url}/call`;
    console.log(`Resulting Fetch URL: "${fullUrl}"`);

    try {
        new URL(fullUrl);
        console.log("[OK] URL is valid according to URL constructor.");
    } catch (e: any) {
        console.log(`[ERROR] URL IS INVALID: ${e.message}`);
    }

    if (key?.endsWith(';') || id?.endsWith(';') || url?.endsWith(';')) {
        console.log("[CRITICAL] Semicolons detected at the end of environment variables!");
        console.log("This will likely cause the Bolna API request to fail with a malformed URL or invalid credentials.");
    }
}

testBolnaConfig();
