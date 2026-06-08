import https from "node:https";
import { parse as parseUrl } from "node:url";

const baseUrl = "https://bukinikdrmoymvjyffce.supabase.co/rest/v1/";
const apiKey = "sb_publishable_efno4pGbVz_YGAN0rwV_TA_SfWrPlZN";

const tables = [
  'profiles',
  'clubs',
  'club_members',
  'events',
  'notifications',
  'opportunities',
  'registrations',
  'resources'
];

function fetchOptions(tableName) {
  return new Promise((resolve) => {
    const targetUrl = `${baseUrl}${tableName}`;
    const parsedUrl = parseUrl(targetUrl);
    
    const options = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port,
      path: parsedUrl.path,
      method: 'OPTIONS',
      headers: {
        'apikey': apiKey,
        'Authorization': `Bearer ${apiKey}`
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ table: tableName, schema: parsed, status: 'OK' });
        } catch (err) {
          resolve({ table: tableName, error: 'Failed to parse JSON: ' + err.message + '. Raw: ' + data.substring(0, 200), status: 'ERROR' });
        }
      });
    });

    req.on('error', (err) => {
      resolve({ table: tableName, error: err.message, status: 'ERROR' });
    });
    
    req.end();
  });
}

async function run() {
  console.log('Fetching tables metadata via OPTIONS...');
  for (const table of tables) {
    const res = await fetchOptions(table);
    console.log(`\nTable: ${res.table} [${res.status}]`);
    if (res.status === 'OK') {
      if (res.schema && res.schema.columns) {
        console.log('  Columns:');
        res.schema.columns.forEach(col => {
          console.log(`    - ${col.name}: ${col.type} (Required: ${!col.nullable}, Default: ${col.default || 'none'})`);
        });
      } else {
        console.log('  No columns found in schema, keys:', Object.keys(res.schema));
        console.log(JSON.stringify(res.schema, null, 2));
      }
    } else {
      console.log(`  Error: ${res.error}`);
    }
  }
}

run();
