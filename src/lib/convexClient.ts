import { ConvexHttpClient } from 'convex/browser';
import {
  getFunctionName,
  type FunctionArgs,
  type FunctionReference,
  type FunctionReturnType,
} from 'convex/server';
import { usePublishStatusStore } from '@/stores/usePublishStatusStore';

const convexUrl = import.meta.env.VITE_CONVEX_URL as string;

if (!convexUrl) {
  console.warn('Missing VITE_CONVEX_URL environment variable');
}

const http = new ConvexHttpClient(convexUrl || '');

/** Where the admin session token is kept after sign-in (see useAuthStore). */
export const ADMIN_TOKEN_KEY = 'admin_session_token';

/**
 * Functions that are open without a session. Every other mutation, and the queries in
 * ADMIN_QUERIES, is admin-only on the server and needs the session token.
 */
const PUBLIC_MUTATIONS = new Set(['dashboard:login', 'dashboard:logout', 'contactMessages:create', 'analytics:track']);
const ADMIN_QUERIES = new Set([
  'dashboard:getStats',
  'contactMessages:list',
  'contactMessages:getById',
  'analytics:list',
  'analytics:getByDateRange',
  'chatbot:settings',
]);

/** Mutations that change snapshot content on the public portfolio site. */
const CONTENT_MUTATION_MODULES = new Set([
  'projects',
  'certificates',
  'heroSettings',
  'aboutSectionImages',
  'skillCategories',
  'workExperience',
  'education',
  'tools',
]);

type ArgsWithoutToken<F extends FunctionReference<'query' | 'mutation'>> = Omit<FunctionArgs<F>, 'adminToken'>;

function withToken(name: string, needsToken: boolean, args: Record<string, unknown> | undefined) {
  if (!needsToken) return args ?? {};
  return { ...(args ?? {}), adminToken: localStorage.getItem(ADMIN_TOKEN_KEY) ?? '' };
}

/** The session expired or was signed out elsewhere: clear it and go back to the sign-in page. */
function handleAuthError(error: unknown): never {
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes('Not authorized')) {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    if (window.location.pathname !== '/admin') window.location.assign('/admin');
  }
  throw error;
}

/**
 * The Convex client for the admin. Same `query` / `mutation` calls as before; the session token is
 * attached automatically for admin-only functions, so callers never pass it themselves.
 */
export const convexClient = {
  async query<Q extends FunctionReference<'query'>>(
    fn: Q,
    args?: ArgsWithoutToken<Q>
  ): Promise<FunctionReturnType<Q>> {
    const name = getFunctionName(fn);
    try {
      return await http.query(fn, withToken(name, ADMIN_QUERIES.has(name), args) as FunctionArgs<Q>);
    } catch (error) {
      return handleAuthError(error);
    }
  },

  async mutation<M extends FunctionReference<'mutation'>>(
    fn: M,
    args?: ArgsWithoutToken<M>
  ): Promise<FunctionReturnType<M>> {
    const name = getFunctionName(fn);
    try {
      const result = await http.mutation(fn, withToken(name, !PUBLIC_MUTATIONS.has(name), args) as FunctionArgs<M>);
      const moduleName = name.split(':')[0];
      if (CONTENT_MUTATION_MODULES.has(moduleName)) {
        usePublishStatusStore.getState().markDirty();
      }
      return result;
    } catch (error) {
      return handleAuthError(error);
    }
  },

  /** Actions are all admin-only */
  async action<A extends FunctionReference<'action'>>(
    fn: A,
    args?: Omit<FunctionArgs<A>, 'adminToken'>
  ): Promise<FunctionReturnType<A>> {
    const name = getFunctionName(fn);
    try {
      const result = await http.action(fn, withToken(name, true, args) as FunctionArgs<A>);
      if (name === 'publish:publishSite') {
        usePublishStatusStore.getState().markPublished();
      }
      return result;
    } catch (error) {
      return handleAuthError(error);
    }
  },
};
