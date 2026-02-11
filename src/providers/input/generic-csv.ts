import Papa from 'papaparse';
import { BaseInputProvider } from '../base.ts';
import type { UnifiedRecord, GenericCSVRow } from '../../types/index.ts';

/**
 * Generic CSV input provider
 * Parses CSV files with flexible column naming
 */
export class GenericCSVInputProvider extends BaseInputProvider {
  readonly name = 'generic-csv';

  parse(fileContent: string): UnifiedRecord[] {
    const parsed = Papa.parse<GenericCSVRow>(fileContent, {
      header: true,
      skipEmptyLines: true,
    });

    if (parsed.errors.length > 0) {
      console.warn('CSV parsing warnings:', parsed.errors);
    }

    return parsed.data.map((row): UnifiedRecord => {
      const type = row.type || row.Type;
      const name = row.name || row.Name;
      const content = row.content || row.Content || row.Value;
      const priority = row.priority ? parseInt(row.priority, 10) : undefined;
      const ttl = row.ttl ? parseInt(row.ttl, 10) : 3600;

      if (!type || !name || !content) {
        throw new Error(
          `Invalid row: missing required field (type=${type}, name=${name}, content=${content})`
        );
      }

      return {
        type: type.toUpperCase(),
        name: this.cleanDomainName(name),
        content: content.replace(/^"|"$/g, ''),
        priority,
        ttl,
      };
    });
  }
}
