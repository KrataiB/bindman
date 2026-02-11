/**
 * Provider Registry
 *
 * Registry for input and output providers with factory functions
 */

import {
  AWSSESInputProvider,
  GenericCSVInputProvider,
  CloudflareOutputProvider,
  Route53OutputProvider,
  JSONOutputProvider,
} from '../../providers/index.ts';
import type { InputProvider, OutputProvider } from '../../providers/base.ts';
import type { InputType, OutputType } from '../types.ts';
import { CLIError } from '../types.ts';

/**
 * Provider factory functions
 */
const inputProviderFactories: Record<InputType, () => InputProvider> = {
  'aws-ses': () => new AWSSESInputProvider(),
  'generic-csv': () => new GenericCSVInputProvider(),
};

const outputProviderFactories: Record<OutputType, () => OutputProvider> = {
  cloudflare: () => new CloudflareOutputProvider(),
  'route53-json': () => new Route53OutputProvider(),
  json: () => new JSONOutputProvider(),
};

/**
 * Create input provider by type
 */
export function createInputProvider(type: InputType): InputProvider {
  const factory = inputProviderFactories[type];
  if (!factory) {
    throw new CLIError(
      `Unknown input type: ${type}`,
      `Valid types: ${getAvailableInputTypes().join(', ')}`
    );
  }
  return factory();
}

/**
 * Create output provider by type
 */
export function createOutputProvider(type: OutputType): OutputProvider {
  const factory = outputProviderFactories[type];
  if (!factory) {
    throw new CLIError(
      `Unknown output type: ${type}`,
      `Valid types: ${getAvailableOutputTypes().join(', ')}`
    );
  }
  return factory();
}

/**
 * Get available input types
 */
export function getAvailableInputTypes(): string[] {
  return Object.keys(inputProviderFactories);
}

/**
 * Get available output types
 */
export function getAvailableOutputTypes(): string[] {
  return Object.keys(outputProviderFactories);
}
