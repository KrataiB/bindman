import { defineConfig } from 'tsup';

export default defineConfig({
  // Entry points
  entry: {
    index: 'src/index.ts',
    cli: 'src/main.ts',
  },

  // Output format
  format: ['esm'],

  // Target environment
  target: 'node18',

  // Output directory
  outDir: 'dist',

  // Bundle all dependencies
  bundle: true,

  // Generate declaration files
  dts: true,

  // Generate source maps
  sourcemap: true,

  // Clean output directory before build
  clean: true,

  // Minify in production
  minify: process.env.NODE_ENV === 'production',

  // Preserve shebang for CLI entry (applied to all outputs)
  banner: {
    js: '#!/usr/bin/env node',
  },

  // Dependencies to bundle vs external
  // - Papaparse: bundle for standalone CLI (pure JS, no Node deps)
  // - Commander: keep external (uses Node.js built-ins like 'events')
  noExternal: ['papaparse'],
  external: ['commander'],

  // Show verbose output
  splitting: false,
});
