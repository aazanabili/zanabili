
import fs from 'fs';
import path from 'path';
import { translateObject } from '../src/backend/lib/translation-service';
import dotenv from 'dotenv';

// Load env vars
const envPath = path.resolve(process.cwd(), '.env');
const envLocalPath = path.resolve(process.cwd(), '.env.local');

if (fs.existsSync(envLocalPath)) {
    dotenv.config({ path: envLocalPath });
} else {
    dotenv.config({ path: envPath });
}
// fallback specific for some setups
if (!process.env.AI_API_KEY && !process.env.OPENCODE_API_KEY) {
    dotenv.config();
}


const messagesDir = path.join(process.cwd(), 'messages');
const sourceFile = path.join(messagesDir, 'en.json');

async function main() {
    console.log('Starting translation of static messages...');

    if (!fs.existsSync(sourceFile)) {
        console.error('Error: Source file messages/en.json not found.');
        process.exit(1);
    }

    const allLangs = ['en', 'ar', 'de'];
    const messages: Record<string, any> = {};

    // 1. Load all files
    for (const lang of allLangs) {
        const file = path.join(messagesDir, `${lang}.json`);
        try {
            if (fs.existsSync(file)) {
                messages[lang] = JSON.parse(fs.readFileSync(file, 'utf-8'));
            } else {
                messages[lang] = {};
            }
        } catch (e) {
            console.warn(`Warning: Could not parse ${lang}.json`);
            messages[lang] = {};
        }
    }

    // 2. Collect all unique keys (flattened for easier processing or recursive)
    // Actually, recursive object traversal is better.
    // Let's iterate recursively through the 'superset' of keys.
    // But constructing a superset is complex. 
    // Simpler approach:
    // Iterate 'en' -> check 'ar', 'de'.
    // Iterate 'ar' -> check 'en', 'de'.
    // Iterate 'de' -> check 'en', 'ar'.
    // This covers all directions.

    // We will do a pass for each target language.
    // For 'en', we look for keys missing in 'en' but present in 'ar' OR 'de'.

    for (const targetLang of allLangs) {
        console.log(`Checking for missing keys in ${targetLang}...`);

        // Find keys missing in targetLang but present in others
        let missingForTarget: any = {};

        for (const sourceLang of allLangs) {
            if (sourceLang === targetLang) continue;

            // Find keys present in source but missing in target
            const missingFromSource = getMissingKeys(messages[sourceLang], messages[targetLang]);
            if (Object.keys(missingFromSource).length > 0) {
                console.log(`    Source ${sourceLang} has ${Object.keys(missingFromSource).length} keys missing in ${targetLang}`);
            }

            // Merge into missingForTarget
            missingForTarget = deepMerge(missingForTarget, missingFromSource);
        }

        if (Object.keys(missingForTarget).length === 0) {
            console.log(`  No missing keys for ${targetLang}.`);
            continue;
        }

        console.log(`  Found ${Object.keys(missingForTarget).length} missing root keys for ${targetLang}. Translating...`);

        // Now we have a structure of keys that are missing. We need values for them.
        // The values in `missingForTarget` are currently from *some* source. 
        // `deepMerge` above blindly took values. 
        // If 'ar' has key 'X' and 'de' has key 'X', deepMerge took one of them.
        // We will strictly translate from that value.
        // Note: The language of the value in `missingForTarget` might be mixed if we merged from AR and DE.
        // The AI model handles mixed language input reasonably well if we say "Translate to Target".

        const targetLangName = targetLang === 'en' ? 'English' : targetLang === 'ar' ? 'Arabic' : 'German';

        // We can optimize by batching or just sending the whole object
        const translated = await translateObject(missingForTarget, targetLangName);

        // Save back
        messages[targetLang] = deepMerge(messages[targetLang], translated);
        fs.writeFileSync(path.join(messagesDir, `${targetLang}.json`), JSON.stringify(messages[targetLang], null, 2));
        console.log(`  Updated ${targetLang}.json`);
    }

    console.log('Sync and translation complete.');
}

function getMissingKeys(source: any, target: any): any {
    const missing: any = {};
    for (const key in source) {
        if (typeof source[key] === 'object' && source[key] !== null) {
            if (!target?.[key] || typeof target[key] !== 'object') {
                // Whole object missing or type mismatch in target, take from source
                missing[key] = source[key];
            } else {
                // Recurse
                const subMissing = getMissingKeys(source[key], target[key]);
                if (Object.keys(subMissing).length > 0) {
                    missing[key] = subMissing;
                }
            }
        } else {
            // Primitive
            if (target?.[key] === undefined || target[key] === "") { // Treat empty string as missing too? Maybe.
                missing[key] = source[key];
            }
        }
    }
    return missing;
}

function deepMerge(target: any, source: any): any {
    // If target is undefined/null, return source (clone)
    if (!target) return JSON.parse(JSON.stringify(source));

    // If source is undefined/null, return target
    if (!source) return target;

    const output = { ...target };
    if (isObject(target) && isObject(source)) {
        Object.keys(source).forEach(key => {
            if (isObject(source[key])) {
                if (!(key in target)) {
                    Object.assign(output, { [key]: source[key] });
                } else {
                    output[key] = deepMerge(target[key], source[key]);
                }
            } else {
                // For missing keys collection, we just overwrite/assign
                // For final merge, we also overwrite if it was missing (which it is, based on logic)
                Object.assign(output, { [key]: source[key] });
            }
        });
    }
    return output;
}

function isObject(item: any) {
    return (item && typeof item === 'object' && !Array.isArray(item));
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
