# bindman

A DNS record conversion utility that transforms DNS records between various provider formats.

## Project Overview

This project is a TypeScript-based CLI tool that converts DNS records from one format to another. It was created to solve the common problem of migrating DNS records between different providers (e.g., AWS SES to Cloudflare, generic CSV to Route53).

The tool uses a unified internal representation (`UnifiedRecord`) and supports pluggable input/output providers for different DNS formats.

## Technology Stack

- **Runtime**: [Bun](https://bun.sh) v1.3.8+ (fast all-in-one JavaScript runtime)
- **Language**: TypeScript 5.x
- **Module System**: ES Modules (`"type": "module"")
- **Build Tool**: [tsup](https://tsup.egoist.dev/) - Fast TypeScript bundler
- **CLI Framework**: [Commander.js](https://github.com/tj/commander.js/) - Node.js command-line interface
- **Dependencies**:
  - `commander` - CLI framework
  - `papaparse` - CSV parsing library
  - `@types/papaparse` - Type definitions for PapaParse

## Project Structure

```
.
├── src/
│   ├── cli/
│   │   └── index.ts        # CLI implementation with Commander.js
│   ├── core/
│   │   └── converter.ts    # Core DNS conversion logic
│   ├── providers/
│   │   ├── base.ts         # Base provider interfaces
│   │   ├── input/          # Input providers (AWS SES, Generic CSV)
│   │   └── output/         # Output providers (Cloudflare, Route53, JSON)
│   ├── types/
│   │   └── index.ts        # TypeScript type definitions
│   ├── utils/
│   │   └── file.ts         # File utilities
│   ├── index.ts            # Library entry point
│   └── main.ts             # CLI entry point
├── dist/                   # Built output (generated)
├── .github/
│   └── workflows/          # GitHub Actions CI/CD
│       ├── ci.yml          # CI workflow (build, test, lint)
│       └── release.yml     # Release workflow
├── tsup.config.ts          # Build configuration
├── package.json            # Project configuration
├── tsconfig.json           # TypeScript configuration
├── bun.lock                # Bun lockfile
├── dns-records.csv         # Sample input file
└── AGENTS.md               # This file
```

## Architecture

### Core Components

1. **UnifiedRecord Interface** - Internal representation of a DNS record:
   ```typescript
   interface UnifiedRecord {
     type: string;       // Record type (A, MX, TXT, CNAME, etc.)
     name: string;       // Domain name
     content: string;    // Record content/value
     priority?: number;  // MX priority (optional)
     ttl: number;        // Time-to-live in seconds
   }
   ```

2. **Input Providers** - Parse various input formats into `UnifiedRecord[]`:
   - `aws-ses` - Parses AWS SES CSV exports with special handling for:
     - Duplicate domain name detection (e.g., `mail.example.com.mail.example.com` → `mail.example.com`)
     - MX record priority extraction from value field
   - `generic-csv` - Standard CSV with flexible column names

3. **Output Providers** - Convert `UnifiedRecord[]` to target formats:
   - `cloudflare` - BIND zone file format for Cloudflare bulk import
   - `route53-json` - AWS Route53 ChangeResourceRecordSets API format
   - `json` - Pretty-printed JSON for general use

4. **CLI** - Modern command-line interface with:
   - Type-safe argument parsing via Commander.js
   - Colored output with emoji icons
   - Helpful error messages with suggestions
   - Auto-generated help and version info

## Build and Run Commands

### Development

```bash
# Install dependencies
bun install

# Run in development (direct TypeScript)
bun run dev -- -i dns-records.csv -t aws-ses -T cloudflare

# Type check
bun run typecheck
```

### Build

```bash
# Build for production (outputs to dist/)
bun run build

# Build with watch mode
bun run build:watch

# Full CI check (typecheck + build)
bun run ci
```

### Running Built CLI

```bash
# Direct execution
./dist/cli.js --help

# Or via bun
bun run dist/cli.js -i dns-records.csv -t aws-ses -T cloudflare
```

### Usage Examples

```bash
# Convert AWS SES CSV to Cloudflare BIND format
bun run convert -- -i dns-records.csv -t aws-ses -T cloudflare

# Convert generic CSV to Route53 JSON
bun run convert -- -i records.csv -t generic-csv -T route53-json -o output.json

# Using the built CLI
./dist/cli.js -i dns-records.csv -t aws-ses -T json
```

## CI/CD

### GitHub Actions Workflows

1. **CI Workflow** (`.github/workflows/ci.yml`):
   - Triggers on push/PR to main/master
   - Jobs:
     - `build`: Type check, build, and upload artifacts
     - `test`: Run tests (currently placeholder)
     - `lint`: Run linter (currently placeholder)

2. **Release Workflow** (`.github/workflows/release.yml`):
   - Triggers on version tags (`v*`)
   - Creates GitHub Release with build artifacts
   - Optional npm publishing (commented out)

### Releasing

```bash
# Tag a new version
git tag v1.0.1
git push origin v1.0.1

# GitHub Actions will automatically create a release
```

## Input/Output Format Details

### AWS SES Input Format

Expected CSV columns: `Type,Name,Value`

Example:
```csv
Type,Name,Value
CNAME,abc._domainkey.example.com,abc.dkim.amazonses.com
MX,mail.example.com.example.com,10 feedback-smtp.us-east-1.amazonses.com
TXT,mail.example.com.example.com,"v=spf1 include:amazonses.com ~all"
```

Special handling:
- Duplicate domain detection: Splits domain by dots and checks if halves match
- MX priority: Extracts priority from value (e.g., "10 mail.server.com")

### Generic CSV Input Format

Flexible column names accepted:
- Type: `type` or `Type`
- Name: `name` or `Name`
- Content: `content`, `Value`, or `Content`
- Priority: `priority` (optional)
- TTL: `ttl` (defaults to 3600)

### Cloudflare Output Format

BIND zone file format:
```
name    ttl    IN    type    content
```

TXT records are wrapped in quotes. MX records include priority.

### Route53 JSON Output Format

AWS ChangeResourceRecordSets API compatible JSON with `UPSERT` actions.

## Code Style Guidelines

- **TypeScript Strict Mode**: Enabled with comprehensive type checking
- **ESNext**: Uses latest ECMAScript features
- **Explicit Types**: All functions and interfaces have explicit type annotations
- **No `any` abuse**: Minimal use of `any` (only for CSV row data from PapaParse)
- **Immutable patterns**: Prefer `const` and pure functions
- **Modular architecture**: Providers are pluggable and independent

## Testing

Currently, this project does not have an automated test suite. To verify functionality:

1. Prepare a sample input CSV file
2. Run the conversion
3. Check the generated output file
4. Validate the output format against your DNS provider's documentation

## Security Considerations

- Input files are read synchronously - ensure file paths are trusted
- No input sanitization for record content - validate DNS values before production use
- Output files are overwritten without confirmation
- No network operations - purely offline file conversion

## Extending the Tool

To add a new input provider:
1. Create a new file in `src/providers/input/`
2. Extend `BaseInputProvider`
3. Implement `parse(fileContent: string): UnifiedRecord[]`
4. Export from `src/providers/input/index.ts`

To add a new output provider:
1. Create a new file in `src/providers/output/`
2. Extend `BaseOutputProvider`
3. Implement `format(records: UnifiedRecord[]): string`
4. Add `fileExtension` property
5. Export from `src/providers/output/index.ts`

To register new providers in CLI:
1. Add the type to `InputType` or `OutputType` in `src/cli/index.ts`
2. Add to the provider factory functions

## Dependencies Update

```bash
# Update all dependencies
bun update

# Check for outdated packages
bun outdated
```

## Notes

- Default TTL is 3600 seconds (1 hour) if not specified in input
- TXT record content in Cloudflare format is wrapped in double quotes
- MX record priority is extracted and stored separately in unified format
- Output files are named `output.json` for JSON formats or `output.txt` for text formats (unless overridden with `-o`)
