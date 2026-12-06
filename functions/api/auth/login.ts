import { verifyServerLogin, type AuthEnv } from '../../../server/verifyAuth.ts';

interface PagesContext {
  request: Request;
  env: AuthEnv;
}

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  try {
    const body = (await context.request.json()) as {
      identifier?: string;
      password?: string;
    };

    const identifier = typeof body.identifier === 'string' ? body.identifier : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const result = await verifyServerLogin(identifier, password, context.env);

    if (!result.configured) {
      return new Response(
        JSON.stringify({
          ok: false,
          unconfigured: true,
          error: 'Authentication secrets are not configured on the server.',
        }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!result.ok) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Invalid credentials.' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ ok: true, userId: 'usr-001' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: 'Malformed authentication request.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
