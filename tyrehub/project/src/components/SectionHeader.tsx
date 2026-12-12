interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
}

export function SectionHeader({ eyebrow, title, subtitle, center }: SectionHeaderProps) {
  return (
    <div className={center ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl'}>
      {eyebrow && (
        <span className="text-xs font-bold uppercase tracking-[0.15em] text-brand-600">
          {eyebrow}
        </span>
      )}
      <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-charcoal-900 text-balance">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-charcoal-500 leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}
