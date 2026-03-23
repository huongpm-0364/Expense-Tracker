#!/usr/bin/env node
/**
 * SpecKit Custom Command: sdd
 * Usage: npx speckit sdd <flow-name> [feature-name]
 * 
 * Generates SDD document by running the specified flow
 */

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const readline = require('readline')
const yaml = require('js-yaml')

const FLOWS_DIR = path.join(process.cwd(), '.speckit', 'flows')
const TEMPLATES_DIR = path.join(process.cwd(), '.speckit', 'templates')
const OUTPUT_DIR = path.join(process.cwd(), 'docs', 'sdd')

async function prompt(question, defaultVal) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  return new Promise(resolve => {
    const q = defaultVal ? `${question} [${defaultVal}]: ` : `${question}: `
    rl.question(q, answer => {
      rl.close()
      resolve(answer.trim() || defaultVal || '')
    })
  })
}

async function runFlow(flowName) {
  const flowFile = path.join(FLOWS_DIR, `${flowName}.yml`)
  if (!fs.existsSync(flowFile)) {
    console.error(`❌ Flow "${flowName}" not found in ${FLOWS_DIR}`)
    process.exit(1)
  }

  const flow = yaml.load(fs.readFileSync(flowFile, 'utf8'))
  console.log(`\n🚀 Running flow: ${flow.name}`)
  console.log(`📝 ${flow.description}\n`)

  const answers = {}
  for (const step of flow.steps) {
    console.log(`\n📌 Step: ${step.name}`)
    for (const p of step.prompts) {
      answers[p.key] = await prompt(p.question, p.default)
    }
  }

  // Generate output
  const date = new Date().toLocaleDateString('vi-VN')
  const filename = flow.output.filename
    .replace('{{feature_name}}', answers.feature_name || 'untitled')
    .replace('{{bug_title}}', answers.bug_title || 'untitled')

  const outDir = path.join(process.cwd(), flow.output.directory)
  fs.mkdirSync(outDir, { recursive: true })
  const outFile = path.join(outDir, filename)

  let content = `# ${answers.feature_name || answers.bug_title} – SDD\n\n`
  content += `**Generated:** ${date}\n\n`
  content += Object.entries(answers)
    .map(([k, v]) => `## ${k}\n${v}`)
    .join('\n\n')

  fs.writeFileSync(outFile, content)
  console.log(`\n✅ SDD generated: ${outFile}`)
}

const [,, flowName = 'feature'] = process.argv
runFlow(flowName).catch(console.error)
