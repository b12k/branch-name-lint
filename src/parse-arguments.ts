import { parseArgs } from 'node:util';

export function parseArguments() {
  const { values } = parseArgs({ options: { name: { type: 'string' } } });
  return values;
}
