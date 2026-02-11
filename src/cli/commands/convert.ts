/**
 * Convert Command
 *
 * The main convert command implementation
 */

import { Command, Option } from 'commander';
import { ConversionService } from '../services/conversion-service.ts';
import { getAvailableInputTypes, getAvailableOutputTypes } from '../services/provider-registry.ts';
import { handleError } from '../utils/error-handler.ts';
import type { CLIOptions } from '../types.ts';

/**
 * Build and configure the convert command
 */
export function buildConvertCommand(): Command {
  const command = new Command('convert')
    .description('Convert DNS records between various formats')
    .requiredOption('-i, --input <file>', 'Input file path')
    .addOption(
      new Option('-t, --input-type <type>', 'Input format')
        .choices(getAvailableInputTypes())
        .makeOptionMandatory()
    )
    .addOption(
      new Option('-T, --output-type <type>', 'Output format')
        .choices(getAvailableOutputTypes())
        .makeOptionMandatory()
    )
    .option('-o, --output <file>', 'Output file path (default: output.<ext>)')
    .action(async (options) => {
      try {
        const service = new ConversionService();
        await service.convert(options as CLIOptions);
      } catch (error) {
        handleError(error);
      }
    });

  return command;
}

/**
 * Create a standalone convert program (for use as default command)
 */
export function createConvertProgram(): Command {
  const program = new Command()
    .name('dns-convert')
    .description('Convert DNS records between various formats (AWS SES, Cloudflare, Route53, etc.)')
    .version('1.0.0', '-v, --version', 'Display version number')
    .helpOption('-h, --help', 'Display help for command')
    .configureHelp({
      sortSubcommands: true,
      showGlobalOptions: true,
    });

  // Add convert command as default
  const convertCmd = buildConvertCommand();
  program
    .addOption(convertCmd.options[0]!) // input
    .addOption(convertCmd.options[1]!) // input-type
    .addOption(convertCmd.options[2]!) // output-type
    .addOption(convertCmd.options[3]!) // output
    .action(async (options) => {
      try {
        const service = new ConversionService();
        await service.convert(options as CLIOptions);
      } catch (error) {
        handleError(error);
      }
    });

  return program;
}
