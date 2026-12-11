// Admin login helpers. Run them yourself in a terminal; nothing is saved or sent anywhere.
// Each prints one line to paste into .env (locally) or into your host's environment settings.
//
//   npm run admin:password   asks for a new password, prints ADMIN_PASSWORD_HASH=...
//   npm run admin:2fa        makes a 2-step login secret for an authenticator app, prints ADMIN_TOTP_SECRET=...
//   npm run admin:secret     prints a new random ADMIN_SESSION_SECRET=...
//
// After changing .env, restart the website. Any change signs everyone out.

import { createHmac, randomBytes, scryptSync } from "node:crypto";
import readline from "node:readline";

const [cmd] = process.argv.slice(2);

/** Asks a question; with `hidden`, what is typed is not shown. */
function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = (s) => {
        if (s.startsWith(question) || s === "\r\n" || s === "\n") rl.output.write(s);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
  });
}

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function toBase32(buf) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}
function totp(key, step) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step));
  const h = createHmac("sha1", key).update(msg).digest();
  const o = h[h.length - 1] & 15;
  return ((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).toString().padStart(6, "0");
}

async function password() {
  console.log("Choose a new admin password: at least 12 characters. A few unrelated words work well.\n");
  const pass = await ask("New password: ", true);
  if (pass.length < 12) return console.error("\nToo short: use at least 12 characters. Nothing was changed.");
  if ((await ask("Type it again: ", true)) !== pass) return console.error("\nThe two didn't match. Nothing was changed.");
  const N = 2 ** 15;
  const salt = randomBytes(16);
  const key = scryptSync(pass, salt, 32, { N, r: 8, p: 1, maxmem: 256 * N * 8 });
  console.log("\nPut this line in .env (and in your host's settings), then delete the ADMIN_PASSWORD line:\n");
  console.log(`ADMIN_PASSWORD_HASH=scrypt:${N}:8:1:${salt.toString("base64url")}:${key.toString("base64url")}\n`);
}

async function twoFactor() {
  const key = randomBytes(20);
  const secret = toBase32(key);
  const label = encodeURIComponent("Studio.B Admin");
  console.log("2-step login setup\n");
  console.log("1. In Google Authenticator, Microsoft Authenticator or similar, choose");
  console.log('   "Enter a setup key" and type this key (time-based):\n');
  console.log(`   ${secret.match(/.{1,4}/g).join(" ")}\n`);
  console.log(`   (Some apps accept a link instead: otpauth://totp/${label}?secret=${secret}&issuer=${label})\n`);
  const step = Math.floor(Date.now() / 30_000);
  const code = (await ask("2. Type the 6-digit code the app now shows: ")).replace(/\s/g, "");
  if (![step - 1, step, step + 1].some((s) => totp(key, s) === code)) {
    return console.error("\nThat code didn't match. Remove the entry from the app and run this again. Nothing was changed.");
  }
  console.log("\n3. It works. Put this line in .env (and in your host's settings), then restart the website:\n");
  console.log(`ADMIN_TOTP_SECRET=${secret}\n`);
  console.log("Keep the setup key somewhere safe (e.g. a password manager): it is the only way to add a new phone.");
}

function secret() {
  console.log("Put this line in .env (and in your host's settings). Changing it signs everyone out:\n");
  console.log(`ADMIN_SESSION_SECRET=${randomBytes(48).toString("base64url")}\n`);
}

if (cmd === "password") await password();
else if (cmd === "2fa") await twoFactor();
else if (cmd === "secret") secret();
else console.log("Use: npm run admin:password | npm run admin:2fa | npm run admin:secret");
