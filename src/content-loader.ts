import { glob } from 'astro/loaders';

export function optionalGlob(options: Parameters<typeof glob>[0]): ReturnType<typeof glob> {
  const loader = glob(options);
  return {
    ...loader,
    load(context) {
      const logger = context.logger.fork(loader.name);
      const warn = logger.warn.bind(logger);
      logger.warn = (message) => {
        // An empty collection is valid while the archive waits for its first entry.
        if (!message.startsWith('No files found matching ')) warn(message);
      };
      return loader.load({ ...context, logger });
    }
  };
}
