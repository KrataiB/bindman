/**
 * DNS Record Types supported by the converter
 */
export type DNSRecordType = 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT' | 'NS' | 'SOA' | 'PTR' | 'SRV' | 'CAA' | string;

/**
 * Unified DNS Record structure used internally
 */
export interface UnifiedRecord {
  /** DNS record type (A, AAAA, CNAME, MX, TXT, etc.) */
  type: string;
  /** Record name/domain */
  name: string;
  /** Record content/value */
  content: string;
  /** Priority for MX records */
  priority?: number;
  /** Time to live in seconds */
  ttl: number;
}

/**
 * CSV row structure for generic CSV input
 */
export interface GenericCSVRow {
  type?: string;
  Type?: string;
  name?: string;
  Name?: string;
  content?: string;
  Content?: string;
  Value?: string;
  priority?: string;
  ttl?: string;
  [key: string]: string | undefined;
}

/**
 * AWS SES CSV row structure
 */
export interface AWSSESCSVRow {
  Type: string;
  Name: string;
  Value: string;
  [key: string]: string | undefined;
}

/**
 * Route53 Change structure for JSON output
 */
export interface Route53Change {
  Action: 'CREATE' | 'DELETE' | 'UPSERT';
  ResourceRecordSet: {
    Name: string;
    Type: string;
    TTL: number;
    ResourceRecords: Array<{ Value: string }>;
  };
}

/**
 * Route53 JSON structure
 */
export interface Route53JSON {
  Changes: Route53Change[];
}
