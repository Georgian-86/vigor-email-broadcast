import Image from "next/image";

/** Shared public shell for the unsubscribe pages: logo, heading, short copy. No app chrome. */
export function UnsubCard({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-bg px-4 py-12">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <span className="inline-flex self-start rounded-md light:bg-brand-tile light:px-2 light:py-1">
          <Image src="/brand/vigor-logo-dark.png" alt="Vigor Launchpad" width={92} height={50} priority />
        </span>
        <div className="flex flex-col gap-6 rounded-lg border border-border bg-surface-1 p-6 shadow-overlay">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl text-text">{title}</h1>
            <p className="text-sm text-muted">{children}</p>
          </div>
          {action}
        </div>
      </div>
    </main>
  );
}
