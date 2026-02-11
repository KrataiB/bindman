/**
 * DNS Record Converter
 * 
 * A TypeScript library for converting DNS records between different formats.
 * Supports AWS SES, Cloudflare, Route53, and generic CSV formats.
 * 
 * @example
 * ```typescript
 * import { DNSConverter, AWSSESInputProvider, CloudflareOutputProvider } from './index';
 * 
 * const converter = new DNSConverter({
 *   inputProvider: new AWSSESInputProvider(),
 *   outputProvider: new CloudflareOutputProvider(),
 * });
 * 
 * const result = converter.convert(fileContent);
 * ```
 */

// Types
export * from './types/index.ts';

// Providers
export * from './providers/index.ts';

// Core
export * from './core/converter.ts';

// Utils
export * from './utils/index.ts';

// CLI
export { runCLI, type CLIOptions, type InputType, type OutputType } from './cli/index.ts';
