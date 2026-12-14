/** Local editor types for the Deno APIs used by this Edge Function.
 * Supabase provides these APIs at deployment; this file emits no runtime code.
 * The Supabase npm import resolves to the installed package through tsconfig.
 */
declare namespace Deno {
  namespace env {
    function get(name: string): string | undefined;
  }
  function serve(handler: (request: Request) => Response | Promise<Response>): void;
}
