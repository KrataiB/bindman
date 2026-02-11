import { BaseOutputProvider } from '../base.ts';
import type { UnifiedRecord, Route53JSON } from '../../types/index.ts';

/**
 * AWS Route53 JSON output provider
 * Generates Route53 ChangeResourceRecordSets API format
 */
export class Route53OutputProvider extends BaseOutputProvider {
  readonly name = 'route53-json';
  readonly fileExtension = 'json';

  format(records: UnifiedRecord[]): string {
    const route53Data: Route53JSON = {
      Changes: records.map((record) => this.createChange(record)),
    };

    return JSON.stringify(route53Data, null, 2);
  }

  private createChange(record: UnifiedRecord): Route53JSON['Changes'][number] {
    const { type, name, content, priority, ttl } = record;
    
    let value: string;
    
    if (type === 'MX') {
      value = this.formatMXValue(priority, content);
    } else if (type === 'TXT') {
      // Route53 expects TXT values quoted
      value = `"${this.cleanTXTContent(content)}"`;
    } else {
      value = content;
    }

    return {
      Action: 'UPSERT',
      ResourceRecordSet: {
        Name: name,
        Type: type,
        TTL: ttl,
        ResourceRecords: [{ Value: value }],
      },
    };
  }
}
