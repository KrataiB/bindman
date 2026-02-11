import type { UnifiedRecord } from '../types/index.ts';

/**
 * Base interface for input providers
 * Input providers convert external formats to UnifiedRecord
 */
export interface InputProvider {
  /**
   * Provider name/identifier
   */
  readonly name: string;

  /**
   * Parse file content into unified records
   * @param fileContent - Raw file content
   * @returns Array of unified DNS records
   */
  parse(fileContent: string): UnifiedRecord[];
}

/**
 * Base interface for output providers
 * Output providers convert UnifiedRecord to external formats
 */
export interface OutputProvider {
  /**
   * Provider name/identifier
   */
  readonly name: string;

  /**
   * Format unified records into output format
   * @param records - Array of unified DNS records
   * @returns Formatted output string
   */
  format(records: UnifiedRecord[]): string;

  /**
   * Get the file extension for this output format
   */
  readonly fileExtension: string;
}

/**
 * Abstract base class for input providers with common functionality
 */
export abstract class BaseInputProvider implements InputProvider {
  abstract readonly name: string;
  abstract parse(fileContent: string): UnifiedRecord[];

  /**
   * Clean domain name by removing trailing dot and fixing duplicates
   */
  protected cleanDomainName(name: string): string {
    let cleanName = name.replace(/\.$/, '');
    const parts = cleanName.split('.');

    // Fix duplicate domain names (e.g., mail.b1n.app.b1n.app -> mail.b1n.app)
    if (parts.length >= 4) {
      const mid = Math.floor(parts.length / 2);
      const firstHalf = parts.slice(0, mid).join('.');
      const secondHalf = parts.slice(mid).join('.');
      if (firstHalf === secondHalf) {
        cleanName = firstHalf;
      }
    }

    return cleanName;
  }

  /**
   * Parse MX record value into priority and content
   */
  protected parseMXValue(value: string): { priority: number; content: string } {
    const valParts = value.trim().split(/\s+/);
    if (valParts.length > 1) {
      const priority = parseInt(valParts[0] as string, 10);
      const content = valParts.slice(1).join(' ');
      return { priority, content };
    }
    return { priority: 10, content: value };
  }
}

/**
 * Abstract base class for output providers with common functionality
 */
export abstract class BaseOutputProvider implements OutputProvider {
  abstract readonly name: string;
  abstract readonly fileExtension: string;
  abstract format(records: UnifiedRecord[]): string;

  /**
   * Format content for TXT records (add quotes if needed)
   */
  protected formatTXTContent(content: string, forBIND: boolean = false): string {
    const cleanContent = content.replace(/^"|"$/g, '');
    return forBIND ? `"${cleanContent}"` : cleanContent;
  }

  /**
   * Clean content for TXT records (remove quotes)
   */
  protected cleanTXTContent(content: string): string {
    return content.replace(/^"|"$/g, '');
  }

  /**
   * Format MX record value
   */
  protected formatMXValue(priority: number | undefined, content: string): string {
    const prio = priority ?? 10;
    return `${prio} ${content}`;
  }
}
