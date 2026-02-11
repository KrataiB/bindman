/**
 * Logger Utility
 *
 * Provides consistent, colored console output with icons
 */

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
} as const;

// Icon characters
const icon = {
  info: 'ℹ️',
  success: '✅',
  error: '❌',
  warning: '⚠️',
  arrow: '➜',
  book: '📖',
  file: '📄',
  sync: '🔄',
} as const;

/**
 * Logger class for consistent terminal output
 */
export class Logger {
  /**
   * Log an info message
   */
  static info(message: string): void {
    console.log(`${icon.info} ${message}`);
  }

  /**
   * Log a success message
   */
  static success(message: string): void {
    console.log(`${colors.green}${icon.success} ${message}${colors.reset}`);
  }

  /**
   * Log an error message
   */
  static error(message: string): void {
    console.error(`${colors.red}${icon.error} Error: ${message}${colors.reset}`);
  }

  /**
   * Log a warning message
   */
  static warning(message: string): void {
    console.warn(`${colors.yellow}${icon.warning} Warning: ${message}${colors.reset}`);
  }

  /**
   * Log a step with an icon
   */
  static step(iconChar: string, message: string): void {
    console.log(`${iconChar} ${colors.cyan}${message}${colors.reset}`);
  }

  /**
   * Log a dimmed (gray) message
   */
  static dim(message: string): void {
    console.log(`${colors.gray}${message}${colors.reset}`);
  }

  /**
   * Get icon by name
   */
  static getIcon(name: keyof typeof icon): string {
    return icon[name];
  }
}

export { icon, colors };
