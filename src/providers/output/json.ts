import { BaseOutputProvider } from '../base.ts';
import type { UnifiedRecord } from '../../types/index.ts';

/**
 * JSON output provider
 * Exports unified records as plain JSON
 */
export class JSONOutputProvider extends BaseOutputProvider {
  readonly name = 'json';
  readonly fileExtension = 'json';

  format(records: UnifiedRecord[]): string {
    return JSON.stringify(records, null, 2);
  }
}
