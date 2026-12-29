import { submitIndexNow } from '../server/indexnow.mjs'

const args = process.argv.slice(2)
if (args.some(arg => !['--dry-run', '--help'].includes(arg))) {
  console.error('Usage: npm run indexnow:submit -- [--dry-run]')
  process.exitCode = 2
} else if (args.includes('--help')) {
  console.log('Usage: npm run indexnow:submit -- [--dry-run]\nReads the LIVE sitemap and submits only when visible public content changed.\nSet INDEXNOW_STATE_DIR to share production deduplication state. Errors are logged and do not fail deployment.')
} else {
  const result = await submitIndexNow({ reason: 'manual', dryRun: args.includes('--dry-run') })
  console.log(JSON.stringify(result, null, 2))
}
