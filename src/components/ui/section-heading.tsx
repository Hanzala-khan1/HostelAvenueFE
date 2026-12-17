import { cn } from '@/lib/utils/cn';

/** Editorial section heading: gold rule + eyebrow, serif title, optional lead paragraph. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  lead,
  center,
  inverse,
  as: Tag = 'h2',
  className,
}: {
  id?: string;
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  center?: boolean;
  /** On midnight surfaces. */
  inverse?: boolean;
  as?: 'h1' | 'h2';
  className?: string;
}) {
  return (
    <div className={cn(center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl', className)}>
      <p
        className={cn(
          'text-eyebrow flex items-center gap-3',
          center && 'justify-center',
          inverse ? 'text-accent' : 'text-accent-text',
        )}
      >
        <span aria-hidden className="gold-rule" />
        {eyebrow}
      </p>
      <Tag
        id={id}
        className={cn('text-h1 mt-4 text-balance', inverse ? 'text-night-fg' : 'text-heading')}
      >
        {title}
      </Tag>
      {lead && (
        <p
          className={cn(
            'mt-4 text-[1.0625rem] leading-relaxed',
            inverse ? 'text-night-muted' : 'text-muted',
          )}
        >
          {lead}
        </p>
      )}
    </div>
  );
}
