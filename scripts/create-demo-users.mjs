// Creates the two demo accounts in your Firebase project (or the local emulator) and prints
// their UIDs. Needs the Email/Password provider to be enabled. Safe to run more than once.
import { readFile } from 'node:fs/promises';
import { loadEnvFile } from 'node:process';

const envFile = new URL('../.env', import.meta.url);
try {
  loadEnvFile(envFile);
} catch {
  console.error('No .env file found. Copy .env.example to .env and add your Firebase keys.');
  process.exit(1);
}

const apiKey = process.env.VITE_FIREBASE_API_KEY;
if (!apiKey) {
  console.error('VITE_FIREBASE_API_KEY is empty in .env.');
  process.exit(1);
}

const emulatorUrl = process.env.VITE_AUTH_EMULATOR_URL;
const baseUrl = emulatorUrl
  ? `${emulatorUrl}/identitytoolkit.googleapis.com/v1`
  : 'https://identitytoolkit.googleapis.com/v1';

async function call(method, account) {
  const response = await fetch(`${baseUrl}/accounts:${method}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: account.email,
      password: account.password,
      returnSecureToken: true,
    }),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message ?? `HTTP ${response.status}`);
  return body.localId;
}

const accounts = JSON.parse(
  await readFile(new URL('../src/config/demoAccounts.json', import.meta.url), 'utf8'),
);

for (const [name, account] of Object.entries(accounts)) {
  try {
    let uid;
    try {
      uid = await call('signUp', account);
      console.log(`Created ${account.email}  UID: ${uid}`);
    } catch (error) {
      if (!error.message.startsWith('EMAIL_EXISTS')) throw error;
      uid = await call('signInWithPassword', account);
      console.log(`${account.email} already exists  UID: ${uid}`);
    }
    if (name === 'driver') console.log(`\nAdd this to .env:\nVITE_DRIVER_UID=${uid}`);
  } catch (error) {
    console.error(`${account.email} failed: ${error.message}`);
    process.exitCode = 1;
  }
}
