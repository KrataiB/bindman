import { BaseOutputProvider } from '../base.ts';
import type { UnifiedRecord } from '../../types/index.ts';

/**
 * Cloudflare BIND-style output provider
 * Generates zone file format compatible with Cloudflare import
 */
export class CloudflareOutputProvider extends BaseOutputProvider {
  readonly name = 'cloudflare';
  readonly fileExtension = 'txt';

  format(records: UnifiedRecord[]): string {
    const lines: string[] = [
      ';; Cloudflare Import Format',
      '',
    ];

    for (const record of records) {
      const line = this.formatRecord(record);
      lines.push(line);
    }

    return lines.join('\n');
  }

  private formatRecord(record: UnifiedRecord): string {
    const { type, name, content, priority, ttl } = record;
    
    // Format content based on record type
    const finalContent = type === 'TXT' 
      ? this.formatTXTContent(content, true)
      : content;

    // BIND format: name TTL class type [priority] content
    if (type === 'MX') {
      const mxPriority = priority ?? 10;
      return `${name}\t${ttl}\tIN\tMX\t${mxPriority}\t${finalContent}`;
    }

    return `${name}\t${ttl}\tIN\t${type}\t${finalContent}`;
  }
}
