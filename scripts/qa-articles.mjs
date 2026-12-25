import { registerHooks } from "node:module";

// Node's native TypeScript loader requires extensions on relative imports.
const catalog = new URL("../src/data/articles.ts", import.meta.url);
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL === catalog.href && /^\.\/[\w-]+$/.test(specifier)) {
      return nextResolve(specifier + ".ts", context);
    }
    return nextResolve(specifier, context);
  },
});

export let articles;
try {
  ({ articles } = await import(catalog.href));
} finally {
  hooks.deregister();
}
