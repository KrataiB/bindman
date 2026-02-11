import type { InputProvider, OutputProvider } from '../providers/base.ts';

/**
 * DNS Converter options
 */
export interface DNSConverterOptions {
  /** Input provider instance */
  inputProvider: InputProvider;
  /** Output provider instance */
  outputProvider: OutputProvider;
}

/**
 * DNS Converter result
 */
export interface DNSConverterResult {
  /** Output file path */
  outputPath: string;
  /** Number of records converted */
  recordCount: number;
  /** Output content */
  content: string;
}

/**
 * DNS Converter error
 */
export class DNSConverterError extends Error {
  constructor(
    message: string,
    cause?: unknown
  ) {
    super(message);
    this.name = 'DNSConverterError';
    (this as Error & { cause?: unknown }).cause = cause;
  }
}

/**
 * DNS Converter
 * Converts DNS records between different formats
 */
export class DNSConverter {
  private inputProvider: InputProvider;
  private outputProvider: OutputProvider;

  constructor(options: DNSConverterOptions) {
    this.inputProvider = options.inputProvider;
    this.outputProvider = options.outputProvider;
  }

  /**
   * Convert DNS records from input format to output format
   * @param fileContent - Raw input file content
   * @returns Conversion result with content and metadata
   */
  convert(fileContent: string): DNSConverterResult {
    try {
      // Parse input
      const records = this.inputProvider.parse(fileContent);
      
      if (records.length === 0) {
        throw new DNSConverterError('No records found in input file');
      }

      // Format output
      const outputContent = this.outputProvider.format(records);
      
      // Generate output filename
      const outputPath = `output.${this.outputProvider.fileExtension}`;

      return {
        outputPath,
        recordCount: records.length,
        content: outputContent,
      };
    } catch (error) {
      if (error instanceof DNSConverterError) {
        throw error;
      }
      throw new DNSConverterError(
        `Conversion failed: ${error instanceof Error ? error.message : String(error)}`,
        error
      );
    }
  }
}
