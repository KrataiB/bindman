/**
 * Conversion Service
 *
 * Orchestrates the DNS conversion process
 */

import { DNSConverter } from '../../core/converter.ts';
import { readFile, writeFile } from '../../utils/file.ts';
import { createInputProvider, createOutputProvider } from './provider-registry.ts';
import { Logger, icon } from '../utils/logger.ts';
import type { CLIOptions } from '../types.ts';

/**
 * DNS conversion service
 */
export class ConversionService {
  /**
   * Execute DNS conversion with given options
   */
  async convert(options: CLIOptions): Promise<void> {
    const { input, inputType, outputType, output } = options;

    // Initialize providers
    const inputProvider = createInputProvider(inputType);
    const outputProvider = createOutputProvider(outputType);

    // Read input file
    Logger.step(icon.book, `Reading input file: ${input}`);
    const fileContent = readFile(input);

    // Create converter and process
    const converter = new DNSConverter({
      inputProvider,
      outputProvider,
    });

    Logger.step(icon.sync, `Converting ${inputType} → ${outputType}...`);
    const result = converter.convert(fileContent);

    // Determine and write output
    const outputPath = output ?? result.outputPath;
    writeFile(outputPath, result.content);

    // Success output
    Logger.success(`Converted ${result.recordCount} record(s)`);
    Logger.step(icon.file, `Output written to: ${outputPath}`);
  }
}
