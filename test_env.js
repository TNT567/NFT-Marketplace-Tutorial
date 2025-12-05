const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'dev.env') });

console.log("From dotenv:", process.env.PRIVATE_KEY ? "Found" : "Not Found");

const devEnvPath = path.join(__dirname, 'dev.env');
if (fs.existsSync(devEnvPath)) {
    const raw = fs.readFileSync(devEnvPath);
    let content = raw.toString("utf8");
    console.log("Raw length:", raw.length);
    console.log("First 50 chars:", content.slice(0, 50));
    
    if (content.includes("PRIVATE_KEY")) {
        console.log("Manual check: Found PRIVATE_KEY string");
    } else {
        console.log("Manual check: NOT Found PRIVATE_KEY string");
        // Try utf16le
        content = raw.toString("utf16le");
        if (content.includes("PRIVATE_KEY")) {
             console.log("Manual check (UTF16LE): Found PRIVATE_KEY string");
        }
    }
} else {
    console.log("File not found at", devEnvPath);
}
