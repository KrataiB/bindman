import Papa from 'papaparse';
import { BaseInputProvider } from '../base.ts';
import type { UnifiedRecord, AWSSESCSVRow } from '../../types/index.ts';

/**
 * AWS SES DNS Records input provider
 * Parses AWS SES CSV export format
 */
export class AWSSESInputProvider extends BaseInputProvider {
  readonly name = 'aws-ses';

  parse(fileContent: string): UnifiedRecord[] {
    const parsed = Papa.parse<AWSSESCSVRow>(fileContent, {
      header: true,
      skipEmptyLines: true,
    });

    if (parsed.errors.length > 0) {
      console.warn('CSV parsing warnings:', parsed.errors);
    }

    return parsed.data.map((row): UnifiedRecord => {
      const { Type, Name, Value } = row;
      
      const cleanName = this.cleanDomainName(Name);
      
      let priority: number | undefined;
      let content = Value;

      // Handle MX records with priority
      if (Type === 'MX') {
        const mxData = this.parseMXValue(Value);
        priority = mxData.priority;
        content = mxData.content;
      }

      return {
        type: Type,
        name: cleanName,
        content: content,
        priority: priority,
        ttl: 3600,
      };
    });
  }
}
