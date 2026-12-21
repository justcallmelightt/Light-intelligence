// Test-only module hooks. vinext 1.x worker builds import `cloudflare:workers`
// for optional tracing. Node cannot load that scheme, so the rendered-HTML test
// replaces it with an empty module. Production on Vercel uses `next build` and
// never loads this file.
export async function resolve(specifier, context, nextResolve) {
  if (specifier === "cloudflare:workers") {
    return { url: "data:text/javascript,export%20default%20%7B%7D%3B", shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
