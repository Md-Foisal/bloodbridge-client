interface Props {
  title: string;
  description?: string;
  // small label above the title
  eyebrow?: string;
  // the page's main action, on the right
  action?: React.ReactNode;
}

// the top of every dashboard page: title, one line under it, the main action on the right, a hairline below
export default function PageHeader({ title, description, eyebrow, action }: Props) {
  return (
    <header className="mb-6 flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2 text-[0.75rem]">{eyebrow}</p>}
        <h1 className="heading-section">{title}</h1>
        {description && <p className="mt-2 max-w-2xl leading-normal text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </header>
  );
}
