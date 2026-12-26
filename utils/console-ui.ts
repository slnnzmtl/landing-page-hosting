/** Class strings shared by the homepage and the inner pages, so both keep one look. */
export const consoleUi = {
  h1: 'm-0 text-[40px] font-semibold leading-[1] tracking-[-0.04em] [text-wrap:balance] break-words md:text-[clamp(44px,4.6vw,60px)]',
  h2: 'm-0 font-semibold tracking-[-0.03em] text-[28px] leading-[1.08] md:text-4xl',
  h2Small: 'm-0 text-2xl font-semibold leading-[1.12] tracking-[-0.025em] md:text-[28px]',
  h3: 'm-0 text-[17px] font-semibold leading-snug tracking-[-0.01em] text-console-text',
  body: 'm-0 text-console-soft',
  small: 'm-0 text-[15px] leading-relaxed text-console-soft',
  label: 'console-label m-0',
  labelMint: 'console-label m-0 !text-console-mint',
  /** Padding for the content side of a ConsoleRail. */
  pane: 'px-5 pb-11 pt-5 md:px-8 md:py-14',
  /** The same for a stacked ConsoleRail, whose label already sits above. */
  paneStacked: 'px-5 pb-11 pt-3 md:px-8 md:pb-14',
  primaryBtn: 'inline-flex min-h-[52px] items-center justify-center rounded-xl bg-console-mint px-6 text-center font-semibold text-console-mint-ink no-underline hover:-translate-y-px md:min-h-[50px]',
  ghostBtn: 'inline-flex min-h-[52px] items-center justify-center rounded-xl border border-console-strong px-6 text-center font-medium text-console-text no-underline hover:-translate-y-px hover:border-console-mint md:min-h-[50px]',
  link: 'text-console-text underline decoration-console-strong underline-offset-4 hover:text-console-mint hover:decoration-console-mint',
  card: 'rounded-xl border border-console-edge bg-console-panel p-5',
  tag: 'inline-flex rounded-md border border-console-rule bg-console-panel px-2.5 py-1 font-geist-mono text-xs text-console-soft',
} as const
