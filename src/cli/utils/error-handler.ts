/**
 * Error Handler Utility
 *
 * Handles errors with user-friendly messages
 */

import { Logger, icon } from './logger.ts';
import { CLIError } from '../types.ts';
import { DNSConverterError } from '../../core/converter.ts';
import { FileError } from '../../utils/file.ts';

/**
 * Handle errors with user-friendly messages and exit
 */
export function handleError(error: unknown): never {
  if (error instanceof CLIError) {
    Logger.error(error.message);
    if (error.suggestion) {
      Logger.dim(`   ${icon.arrow} ${error.suggestion}`);
    }
  } else if (error instanceof FileError) {
    Logger.error(`File error: ${error.message}`);
  } else if (error instanceof DNSConverterError) {
    Logger.error(`Conversion failed: ${error.message}`);
  } else {
    const message = error instanceof Error ? error.message : String(error);
    Logger.error(`Unexpected error: ${message}`);
  }

  process.exit(1);
}
