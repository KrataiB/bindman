import fs from 'fs';
import path from 'path';

/**
 * File utilities for DNS converter
 */

/**
 * Read file content
 * @param filePath - Path to file
 * @returns File content as string
 */
export function readFile(filePath: string): string {
  try {
    const resolvedPath = path.resolve(filePath);
    
    if (!fs.existsSync(resolvedPath)) {
      throw new FileError(`File not found: ${resolvedPath}`);
    }

    const stats = fs.statSync(resolvedPath);
    if (!stats.isFile()) {
      throw new FileError(`Path is not a file: ${resolvedPath}`);
    }

    return fs.readFileSync(resolvedPath, 'utf8');
  } catch (error) {
    if (error instanceof FileError) {
      throw error;
    }
    throw new FileError(
      `Failed to read file: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Write content to file
 * @param filePath - Path to output file
 * @param content - Content to write
 */
export function writeFile(filePath: string, content: string): void {
  try {
    const resolvedPath = path.resolve(filePath);
    const dir = path.dirname(resolvedPath);

    // Create directory if it doesn't exist
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(resolvedPath, content, 'utf8');
  } catch (error) {
    throw new FileError(
      `Failed to write file: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Check if file exists
 * @param filePath - Path to check
 */
export function fileExists(filePath: string): boolean {
  return fs.existsSync(path.resolve(filePath));
}

/**
 * File error class
 */
export class FileError extends Error {
  constructor(
    message: string,
    cause?: unknown
  ) {
    super(message);
    this.name = 'FileError';
    (this as Error & { cause?: unknown }).cause = cause;
  }
}
