// Loads the sample bank, plus any JSON or CSV files given as arguments, into SQLite.
import { existsSync, readFileSync } from "node:fs";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../src/generated/prisma/client";
import { SAMPLE_BANK } from "../src/lib/content";
import { importBank } from "../src/lib/importer";

if (existsSync(".env")) process.loadEnvFile(".env");
const prisma = new PrismaClient({ adapter: new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./dev.db" }) });

const banks = [SAMPLE_BANK];
for (const file of process.argv.slice(2)) {
  const { bank, errors } = importBank(readFileSync(file, "utf8"), file);
  for (const e of errors) console.error(`${file}: ${e}`);
  banks.push(bank);
}

for (const bank of banks) {
  for (const [id, { title, ...rest }] of Object.entries(bank.passages)) {
    const data = { title, body: JSON.stringify(rest) };
    await prisma.passage.upsert({ where: { id }, create: { id, ...data }, update: data });
  }
  for (const { id, exam, section, topic, type, difficulty, passageId, prompt, explanation, source, license, ...rest } of bank.questions) {
    const data = { exam, section, topic, type, difficulty, passageId: passageId ?? null, prompt, explanation, source, license, payload: JSON.stringify(rest) };
    await prisma.question.upsert({ where: { id }, create: { id, ...data }, update: data });
  }
}
console.log(`Questions in the database: ${await prisma.question.count()}`);
await prisma.$disconnect();
