// React's cache() exists only inside Next.js. Outside it (tests, demo data), call the function directly.
import { createRequire } from 'node:module';

createRequire(import.meta.url)('react').cache ??= (fn) => fn;
