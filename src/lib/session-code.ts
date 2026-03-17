import { customAlphabet } from 'nanoid';

// No-lookalike alphabet: excludes 1/l/I, 0/O/o to avoid confusion when sharing verbally
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz';
const generateCode = customAlphabet(ALPHABET, 6);

export function createSessionCode(): string {
  return generateCode();
}
