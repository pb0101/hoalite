#!/usr/bin/env node
/**
 * Creates all HOA Lite database tables in Supabase.
 * Run once: npm run setup-db
 *
 * Requires DATABASE_URL in apps/web/.env.local
 * Format: postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
 */

import postgres from 'postgres'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Load .env.local
const envPath = resolve(__dirname, '../apps/web/.env.local')
let envContent
try {
  envContent = readFileSync(envPath, 'utf-8')
} catch {
  console.error('❌  Could not read apps/web/.env.local')
  console.error('    Copy apps/web/.env.local.example to apps/web/.env.local and fill it in.')
  process.exit(1)
}

const dbUrl = envContent.match(/^DATABASE_URL=(.+)$/m)?.[1]?.trim()
if (!dbUrl) {
  console.error('❌  DATABASE_URL not found in apps/web/.env.local')
  console.error('')
  console.error('    Add it from: Supabase Dashboard → Settings → Database → Connection string')
  console.error('    Use the "Transaction" mode URL (port 6543) and append ?sslmode=require')
  console.error('')
  console.error('    Example:')
  console.error('    DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-us-east-1.pooler.supabase.com:6543/postgres?sslmode=require')
  process.exit(1)
}

const migrationPath = resolve(__dirname, '../packages/supabase/migrations/001_initial_schema.sql')
const sql_text = readFileSync(migrationPath, 'utf-8')

console.log('🔌  Connecting to Supabase...')
const sql = postgres(dbUrl, { ssl: 'require', max: 1 })

try {
  console.log('🏗️   Running migration 001_initial_schema.sql...')
  await sql.unsafe(sql_text)
  console.log('✅  Database setup complete!')
  console.log('')
  console.log('Tables created:')
  const tables = await sql`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public'
    ORDER BY tablename
  `
  tables.forEach(({ tablename }) => console.log(`    • ${tablename}`))
} catch (err) {
  if (err.message?.includes('already exists')) {
    console.log('ℹ️   Tables already exist — nothing to do.')
  } else {
    console.error('❌  Migration failed:', err.message)
    process.exit(1)
  }
} finally {
  await sql.end()
}
