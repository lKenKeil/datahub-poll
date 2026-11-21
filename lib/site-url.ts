import 'server-only';

const LOCAL_SITE_URL = 'http://localhost:3000';

function parseSiteUrl(value: string | undefined) {
  const candidate = value?.trim();
  if (!candidate) return null;

  const hasProtocol = /^https?:\/\//i.test(candidate);
  const isBareHost = /^(?:\[[\da-f:.]+\]|[^:/?#\\]+)(?::\d+)?(?:[/?#]|$)/i.test(candidate);
  if (!hasProtocol && !isBareHost) return null;

  const isLocalHost = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:[/?#]|$)/i.test(candidate);
  const normalized = hasProtocol ? candidate : `${isLocalHost ? 'http' : 'https'}://${candidate}`;

  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    return new URL(parsed.origin);
  } catch {
    return null;
  }
}

export function getSiteUrl() {
  const siteUrl = parseSiteUrl(process.env.SITE_URL);
  if (siteUrl) return siteUrl;

  if (process.env.VERCEL_ENV === 'preview') {
    // The project's production URL is also available in Preview.
    return parseSiteUrl(process.env.VERCEL_URL)
      ?? parseSiteUrl(process.env.VERCEL_BRANCH_URL)
      ?? new URL(LOCAL_SITE_URL);
  }

  const publicSiteUrl = parseSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
  if (publicSiteUrl) return publicSiteUrl;

  if (process.env.VERCEL_ENV === 'development') return new URL(LOCAL_SITE_URL);

  return parseSiteUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL)
    ?? parseSiteUrl(process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL)
    ?? parseSiteUrl(process.env.VERCEL_URL)
    ?? parseSiteUrl(process.env.NEXT_PUBLIC_VERCEL_URL)
    ?? new URL(LOCAL_SITE_URL);
}
