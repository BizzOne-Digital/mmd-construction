/**
 * Secure first-admin initialization. No default credentials are ever hardcoded.
 *   npm run create-admin -- --email you@company.com --name "Full Name"
 * You will be prompted for the password (or set ADMIN_PASSWORD for non-interactive environments).
 * Use --reset to set a new password for an existing admin.
 */
import { config as loadEnv } from "dotenv";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User } from "../src/models";

loadEnv({ path: ".env.local" });
loadEnv();

function arg(name: string) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

function prompt(question: string, hidden = false): Promise<string> {
  let muted = false;
  const output = new Writable({
    write(chunk, enc, cb) {
      if (!muted) process.stdout.write(chunk, enc as BufferEncoding);
      cb();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    });
    muted = hidden;
  });
}

function validatePassword(pw: string) {
  if (pw.length < 12) return "Password must be at least 12 characters.";
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Password must include letters and numbers.";
  return null;
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set (add it to .env.local)");
  const email = (arg("email") ?? (await prompt("Admin email: "))).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Invalid email address.");
  const reset = process.argv.includes("--reset");

  await mongoose.connect(uri);
  await User.syncIndexes();
  const existing = await User.findOne({ email }).select("role").lean<{ role: string }>();
  if (existing && !reset) throw new Error("A user with this email already exists. Use --reset to set a new password for an admin.");
  if (existing && existing.role !== "admin") throw new Error("This email belongs to a customer account.");

  const name = existing ? undefined : (arg("name") ?? (await prompt("Full name: ")));
  if (!existing && (!name || name.length < 2)) throw new Error("Name is required.");

  const password = process.env.ADMIN_PASSWORD ?? (await prompt("Password (min 12 chars, hidden): ", true));
  const problem = validatePassword(password);
  if (problem) throw new Error(problem);
  if (!process.env.ADMIN_PASSWORD) {
    const confirm = await prompt("Confirm password: ", true);
    if (confirm !== password) throw new Error("Passwords do not match.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  if (existing) {
    await User.updateOne({ email }, { $set: { passwordHash, isActive: true } });
    console.log(`Password reset for admin ${email}.`);
  } else {
    await User.create({ name, email, passwordHash, role: "admin", isActive: true });
    console.log(`Admin account created for ${email}. Sign in at /admin/login.`);
  }
}

main()
  .catch((e) => {
    console.error(`Error: ${(e as Error).message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
