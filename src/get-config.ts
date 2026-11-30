import { cosmiconfig } from 'cosmiconfig';
import { z } from 'zod';

const patternListSchema = z.array(z.string());

const configSchema = z.object({
  params: z
    .record(z.string(), patternListSchema)
    .default({ name: ['[a-z0-9-]+'], type: ['fix', 'docs', 'misc', 'improve', 'introduce'] }),
  pattern: z.string().default(':type/:name'),
  prohibited: z.array(z.string()).default(['ci', 'wip', 'main', 'test', 'build', 'master', 'release']),
});

type Config = z.infer<typeof configSchema>;

async function getConfig(moduleName: string) {
  const result = await cosmiconfig(moduleName, { searchStrategy: 'global' }).search();
  return configSchema.parse(result?.config ?? {});
}

export { type Config, getConfig };
