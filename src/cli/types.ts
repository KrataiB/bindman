/**
 * CLI Type Definitions
 */

/**
 * Supported input provider types
 */
export type InputType = 'aws-ses' | 'generic-csv';

/**
 * Supported output provider types
 */
export type OutputType = 'cloudflare' | 'route53-json' | 'json';

/**
 * CLI Options interface
 */
export interface CLIOptions {
  /** Input file path */
  input: string;
  /** Input format type */
  inputType: InputType;
  /** Output format type */
  outputType: OutputType;
  /** Output file path (optional) */
  output?: string;
}

/**
 * CLI Error with optional suggestion
 */
export class CLIError extends Error {
  constructor(
    message: string,
    public readonly suggestion?: string
  ) {
    super(message);
    this.name = 'CLIError';
  }
}
