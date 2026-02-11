#!/usr/bin/env node
/**
 * DNS Record Converter - CLI
 *
 * Modern CLI built with Commander.js
 * Converts DNS records between various formats (AWS SES, Cloudflare, Route53, etc.)
 */

import { createConvertProgram } from './commands/convert.ts';
import { handleError } from './utils/error-handler.ts';

/**
 * Run CLI with provided arguments
 */
export async function runCLI(argv: string[] = process.argv): Promise<void> {
  try {
    const program = createConvertProgram();
    await program.parseAsync(argv);
  } catch (error) {
    handleError(error);
  }
}

// Run if executed directly
if (import.meta.main) {
  runCLI();
}

// Re-exports for library use
export * from './types.ts';
export { Logger, icon, colors } from './utils/logger.ts';
export { ConversionService } from './services/conversion-service.ts';
export {
  createInputProvider,
  createOutputProvider,
  getAvailableInputTypes,
  getAvailableOutputTypes,
} from './services/provider-registry.ts';
export { buildConvertCommand, createConvertProgram } from './commands/convert.ts';
