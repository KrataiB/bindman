/**
 * DNS Record Converter - CLI Entry Point
 *
 * Usage:
 *   bun run src/main.ts --input <file> --input-type <type> --output-type <type>
 *
 * Examples:
 *   bun run src/main.ts -i dns-records.csv -it aws-ses -ot cloudflare
 *   bun run src/main.ts -i records.csv -it generic-csv -ot route53-json -o output.json
 */

import { runCLI } from './cli/index.ts';

// Run the CLI application
runCLI();
