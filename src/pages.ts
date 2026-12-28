type Page = Readonly<
  {
    id: string;
    label: string;
    title: string;
    description: string;
    art: 'server' | 'clock' | 'globe' | 'shield' | 'browser';
  } & (
    { kind: 'error'; code: '5xx' | '1xxx' | '429' | '403'; help: string } | { kind: 'challenge' }
  )
>;

// IDs correspond to the existing public filenames. Keep all visitor-facing copy here.
export const pages = [
  {
    id: '500',
    kind: 'error',
    code: '5xx',
    label: 'Server error',
    title: 'Server error',
    description: 'The server couldn’t complete your request. Please wait a moment and try again.',
    help: 'If the error continues, contact the site owner. Include the Ray ID below and what you were doing when the error occurred.',
    art: 'server',
  },
  {
    id: '429',
    kind: 'error',
    code: '429',
    label: 'Rate limit',
    title: 'Too many requests',
    description:
      'This site received too many requests from your network. Wait a few minutes before trying again.',
    help: 'Pause any automatic refreshes. If you still can’t get through after a break, share the Ray ID below with the site owner.',
    art: 'clock',
  },
  {
    id: '1000',
    kind: 'error',
    code: '1xxx',
    label: 'Cloudflare error',
    title: 'Request failed',
    description:
      'Cloudflare couldn’t complete your request. The site’s settings may need attention.',
    help: 'Only the site owner can change the site’s configuration. Share the error details and Ray ID below with them.',
    art: 'globe',
  },
  {
    id: 'waf',
    kind: 'error',
    code: '403',
    label: 'Firewall block',
    title: 'Request blocked',
    description:
      'A firewall rule on this site blocked your request. If this seems like a mistake, contact the site owner.',
    help: 'Include the Ray ID below and describe the action that triggered the block. The site owner can use those details to check the firewall rule.',
    art: 'shield',
  },
  {
    id: 'country-block',
    kind: 'error',
    code: '403',
    label: 'IP or country block',
    title: 'Access restricted',
    description:
      'This site limits access from your IP address or region. Contact the site owner if you think you should have access.',
    help: 'The site owner controls these restrictions. Send them the Ray ID below so they can look up your request.',
    art: 'globe',
  },
  {
    id: 'managed-challenge',
    kind: 'challenge',
    label: 'Managed challenge',
    title: 'Security check',
    description:
      'Cloudflare is checking your connection to help protect this site from automated traffic. Follow any prompts to continue.',
    art: 'shield',
  },
  {
    id: 'challenge',
    kind: 'challenge',
    label: 'Interactive challenge',
    title: 'Verify you’re human',
    description: 'Complete the security check below to continue to the site.',
    art: 'browser',
  },
  {
    id: 'js-challenge',
    kind: 'challenge',
    label: 'Browser check',
    title: 'Checking your browser',
    description:
      'Keep this page open while Cloudflare verifies your browser. You’ll continue automatically when the check is complete.',
    art: 'browser',
  },
  {
    id: 'country-challenge',
    kind: 'challenge',
    label: 'IP or country challenge',
    title: 'Verify your access',
    description:
      'This site requires an extra security check for your network or region. Follow any prompts to continue.',
    art: 'globe',
  },
] as const satisfies readonly Page[];

export type PageSpec = (typeof pages)[number];

export function boxToken(page: PageSpec): string | undefined {
  if (page.kind === 'challenge') return '::CF_WIDGET_BOX::';
  if (page.code === '5xx') return '::CLOUDFLARE_ERROR_500S_BOX::';
  if (page.code === '1xxx') return '::CLOUDFLARE_ERROR_1000S_BOX::';
  return undefined;
}
