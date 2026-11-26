export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-8 sm:pt-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-foreground/70 pb-5">
        <div>
          <h1 className="text-4xl leading-tight">{title}</h1>
          {description && <p className="mt-2 font-serif text-lg italic text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
