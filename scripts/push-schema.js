#!/usr/bin/env node
// Script push schema SQL lên Supabase

const fs = require('fs')
const https = require('https')
const path = require('path')

// Load env
const envPath = path.join(__dirname, '../.env.local')
const envContent = fs.readFileSync(envPath, 'utf-8')
const env = Object.fromEntries(
  envContent.split('\n')
    .filter(l => l.includes('=') && !l.startsWith('#'))
    .map(l => {
      const idx = l.indexOf('=')
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()]
    })
)

const PROJECT_REF = new URL(env.NEXT_PUBLIC_SUPABASE_URL).hostname.split('.')[0]
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY
const SQL = fs.readFileSync(path.join(__dirname, '../supabase/schema.sql'), 'utf-8')

console.log(`\n🚀 Pushing schema to Supabase project: ${PROJECT_REF}`)
console.log('─'.repeat(50))

const body = JSON.stringify({ query: SQL })

const options = {
  hostname: 'api.supabase.com',
  path: `/v1/projects/${PROJECT_REF}/database/query`,
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${SERVICE_KEY}`,
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body),
  },
}

const req = https.request(options, (res) => {
  let data = ''
  res.on('data', chunk => data += chunk)
  res.on('end', () => {
    if (res.statusCode === 200 || res.statusCode === 201) {
      console.log('✅ Schema pushed successfully!')
      console.log('\n📋 Tables created:')
      ;['profiles', 'categories', 'transactions'].forEach(t => console.log(`   - ${t}`))
    } else {
      console.error(`❌ Error (HTTP ${res.statusCode}):`)
      try {
        const json = JSON.parse(data)
        // If error is "already exists", it's OK
        if (json.message && json.message.includes('already exists')) {
          console.log('⚠️  Some objects already exist (OK if re-running)')
        } else {
          console.error(JSON.stringify(json, null, 2))
        }
      } catch {
        console.error(data.slice(0, 500))
      }
    }
  })
})

req.on('error', (e) => {
  console.error('❌ Request failed:', e.message)
})

req.write(body)
req.end()
