# bindman

A DNS record conversion utility that transforms DNS records between various provider formats.

## Project Overview

This project is a TypeScript-based CLI tool and library that converts DNS records from one format to another. It was created to solve the common problem of migrating DNS records between different providers (e.g., AWS SES to Cloudflare, generic CSV to Route53).

The tool uses a unified internal representation (`UnifiedRecord`) and supports pluggable input/output providers for different DNS formats.

## Technology Stack

- **Runtime**: [Bun](https://bun.sh) v1.0.0+ (fast all-in-one JavaScript runtime)
- **Language**: TypeScript 5.x
- **Module System**: ES Modules (`"type": "module"`)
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
│   │   ├── commands/
│   │   │   ├── convert.ts      # Convert command implementation
│   │   │   └── index.ts        # Command exports
│   │   ├── services/
│   │   │   ├── conversion-service.ts  # CLI conversion service
│   │   │   ├── provider-registry.ts   # Provider factory functions
│   │   │   └── index.ts
│   │   ├── utils/
│   │   │   ├── error-handler.ts       # Error handling utilities
│   │   │   ├── logger.ts              # Colored logging utilities
│   │   │   └── index.ts
│   │   ├── types.ts            # CLI type definitions
│   │   └── index.ts            # CLI entry point and exports
│   ├── core/
│   │   └── converter.ts        # Core DNS conversion logic
│   ├── providers/
│   │   ├── base.ts             # Base provider interfaces and abstract classes
│   │   ├── input/
│   │   │   ├── aws-ses.ts      # AWS SES CSV input provider
│   │   │   ├── generic-csv.ts  # Generic CSV input provider
│   │   │   └── index.ts
│   │   ├── output/
│   │   │   ├── cloudflare.ts   # Cloudflare BIND output provider
│   │   │   ├── route53.ts      # Route53 JSON output provider
│   │   │   ├── json.ts         # Plain JSON output provider
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── types/
│   │   └── index.ts            # Shared TypeScript types
│   ├── utils/
│   │   ├── file.ts             # File utilities (readFile, writeFile, etc.)
│   │   └── index.ts
│   ├── index.ts                # Library entry point
│   └── main.ts                 # CLI main entry point
├── dist/                       # Built output (generated)
├── .github/
│   └── workflows/              # GitHub Actions CI/CD
│       ├── ci.yml              # CI workflow (build, test, lint)
│       └── release.yml         # Release workflow (GitHub release + npm publish)
├── tsup.config.ts              # Build configuration
├── package.json                # Project configuration
├── tsconfig.json               # TypeScript configuration
├── bun.lock                    # Bun lockfile
├── dns-records.csv             # Sample input file
├── README.md                   # User documentation
├── LICENSE                     # MIT License
└── AGENTS.md                   # This file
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
   - `AWSSESInputProvider` - Parses AWS SES CSV exports with special handling for:
     - Duplicate domain name detection (e.g., `mail.example.com.mail.example.com` → `mail.example.com`)
     - MX record priority extraction from value field
   - `GenericCSVInputProvider` - Standard CSV with flexible column names

3. **Output Providers** - Convert `UnifiedRecord[]` to target formats:
   - `CloudflareOutputProvider` - BIND zone file format for Cloudflare bulk import
   - `Route53OutputProvider` - AWS Route53 ChangeResourceRecordSets API format
   - `JSONOutputProvider` - Pretty-printed JSON for general use

4. **DNSConverter** - Core conversion class that orchestrates input/output providers

5. **CLI** - Modern command-line interface with:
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
     - `test`: Run tests (continue-on-error)
     - `lint`: Run linter (continue-on-error)

2. **Release Workflow** (`.github/workflows/release.yml`):
   - Triggers on version tags (`v*`)
   - Creates GitHub Release with build artifacts
   - Publishes to npm (requires `NPM_TOKEN` secret)

3. **Dependabot** (`.github/dependabot.yml`):
   - Automatically checks for dependency updates weekly
   - Monitors npm (package.json) and GitHub Actions
   - Groups patch and minor updates to reduce PR noise
   - Auto-assigns reviewers and labels

### Releasing

```bash
# Update version
npm version patch   # or minor/major

# Push with tags
git push origin main --tags

# GitHub Actions will automatically:
# 1. Create a GitHub Release
# 2. Publish to npm
```

### Manual Publishing

```bash
# Build first
bun run build

# Publish to npm
npm publish

# For first-time scoped package
npm publish --access public
```

## Input/Output Format Details

### AWS SES Input Format

Expected CSV columns: `Type,Name,Value`

Example:
```csv
Type,Name,Value
CNAME,abc._domainkey.example.com,abc.dkim.amazonses.com
MX,mail.example.com,10 feedback-smtp.us-east-1.amazonses.com
TXT,mail.example.com,"v=spf1 include:amazonses.com ~all"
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

### Adding a New Input Provider

1. Create a new file in `src/providers/input/`
2. Extend `BaseInputProvider`
3. Implement `parse(fileContent: string): UnifiedRecord[]`
4. Add to `src/providers/input/index.ts`
5. Register in `src/cli/services/provider-registry.ts`
6. Add to `InputType` in `src/cli/types.ts`

### Adding a New Output Provider

1. Create a new file in `src/providers/output/`
2. Extend `BaseOutputProvider`
3. Implement `format(records: UnifiedRecord[]): string`
4. Add `fileExtension` property
5. Add to `src/providers/output/index.ts`
6. Register in `src/cli/services/provider-registry.ts`
7. Add to `OutputType` in `src/cli/types.ts`

## Dependencies Update

### Manual Update

```bash
# Update all dependencies
bun update

# Check for outdated packages
bun outdated
```

### Automated Updates (Dependabot)

This project uses Dependabot for automated dependency updates:

- **Schedule**: Weekly (Mondays at 09:00)
- **Ecosystems monitored**:
  - npm (package.json dependencies)
  - GitHub Actions (workflow files)
- **Features**:
  - Groups patch updates into a single PR
  - Groups minor updates (excluding typescript and tsup)
  - Auto-labels PRs with "dependencies"
  - Limits open PRs to 10 for npm, 5 for actions

To customize, edit `.github/dependabot.yml`.

**Note**: Dependabot monitors package.json but the project uses Bun. After Dependabot creates a PR, you may need to run `bun install` to update `bun.lock`.

## Notes

- Default TTL is 3600 seconds (1 hour) if not specified in input
- TXT record content in Cloudflare format is wrapped in double quotes
- MX record priority is extracted and stored separately in unified format
- Output files are named `output.json` for JSON formats or `output.txt` for text formats (unless overridden with `-o`)
- The CLI supports both `dns-convert` and `bindman` as command names
