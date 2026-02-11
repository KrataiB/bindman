# bindman

[![npm version](https://badge.fury.io/js/bindman.svg)](https://www.npmjs.com/package/bindman)
[![CI](https://github.com/username/bindman/actions/workflows/ci.yml/badge.svg)](https://github.com/username/bindman/actions)

A DNS record conversion utility that transforms DNS records between various provider formats.

## Features

- 🔄 Convert between AWS SES, Cloudflare, Route53, and generic CSV formats
- 📦 Available as both CLI tool and JavaScript/TypeScript library
- 🎨 Colored output with helpful error messages
- 🔧 Extensible provider architecture
- ⚡ Fast - built with Bun/Node.js

## Installation

### Global CLI Installation

```bash
# Using npm
npm install -g bindman

# Using bun
bun install -g bindman
```

### Local Project Installation

```bash
# Using npm
npm install bindman

# Using bun
bun install bindman
```

### Using npx (no installation)

```bash
npx bindman -i dns-records.csv -t aws-ses -T cloudflare
```

## CLI Usage

```bash
# Convert AWS SES CSV to Cloudflare BIND format
dns-convert -i dns-records.csv -t aws-ses -T cloudflare

# Convert generic CSV to Route53 JSON
bindman -i records.csv -t generic-csv -T route53-json -o output.json

# Show help
dns-convert --help
```

### CLI Options

```
Options:
  -v, --version             Display version number
  -i, --input <file>        Input file path (required)
  -t, --input-type <type>   Input format: aws-ses, generic-csv (required)
  -T, --output-type <type>  Output format: cloudflare, route53-json, json (required)
  -o, --output <file>       Output file path (default: output.<ext>)
  -h, --help                Display help for command
```

### Supported Formats

| Input Type | Description |
|------------|-------------|
| `aws-ses` | AWS SES CSV export format |
| `generic-csv` | Generic CSV with type, name, value columns |

| Output Type | Description |
|-------------|-------------|
| `cloudflare` | BIND zone file format for Cloudflare |
| `route53-json` | AWS Route53 ChangeResourceRecordSets API |
| `json` | Plain JSON format |

## Library Usage

### TypeScript/JavaScript

```typescript
import { 
  DNSConverter, 
  AWSSESInputProvider, 
  CloudflareOutputProvider 
} from 'bindman';

const converter = new DNSConverter({
  inputProvider: new AWSSESInputProvider(),
  outputProvider: new CloudflareOutputProvider(),
});

const csvContent = `
Type,Name,Value
CNAME,abc._domainkey.example.com,abc.dkim.amazonses.com
MX,mail.example.com,10 feedback-smtp.us-east-1.amazonses.com
`;

const result = converter.convert(csvContent);
console.log(`Converted ${result.recordCount} records`);
console.log(result.content);
```

### Available Providers

**Input Providers:**
- `AWSSESInputProvider` - Parse AWS SES CSV format
- `GenericCSVInputProvider` - Parse generic CSV format

**Output Providers:**
- `CloudflareOutputProvider` - Generate Cloudflare BIND format
- `Route53OutputProvider` - Generate Route53 JSON format
- `JSONOutputProvider` - Generate plain JSON

## Input Format Examples

### AWS SES CSV Format

```csv
Type,Name,Value
CNAME,abc._domainkey.example.com,abc.dkim.amazonses.com
MX,mail.example.com.example.com,10 feedback-smtp.us-east-1.amazonses.com
TXT,mail.example.com.example.com,"v=spf1 include:amazonses.com ~all"
```

### Generic CSV Format

```csv
type,name,content,ttl
A,example.com,192.168.1.1,3600
CNAME,www.example.com,example.com,3600
MX,mail.example.com,10 mail.server.com,3600
```

## Development

### Setup

```bash
# Clone the repository
git clone https://github.com/username/bindman.git
cd bindman

# Install dependencies
bun install

# Build
bun run build

# Run in development
bun run dev -- -i dns-records.csv -t aws-ses -T cloudflare
```

### Scripts

```bash
bun run build        # Build for production
bun run build:watch  # Build with watch mode
bun run typecheck    # Run TypeScript type checking
bun run ci           # Full CI check (typecheck + build)
bun run convert      # Run CLI via source
```

### Project Structure

```
src/
├── cli/           # CLI implementation
├── core/          # Core converter logic
├── providers/     # Input/output providers
├── types/         # TypeScript types
└── utils/         # Utilities
```

## CI/CD

This project uses GitHub Actions for:
- **CI**: Build, type-check, and test on every push/PR
- **Release**: Automatic GitHub releases and npm publishing on version tags

To publish a new version:

```bash
git tag v1.0.1
git push origin v1.0.1
```

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
