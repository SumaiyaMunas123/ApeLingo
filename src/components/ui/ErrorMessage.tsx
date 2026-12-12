/**
 * Errors must never be colour-only. Icon + sentence, red text.
 */
export function ErrorMessage({ children }: { children: string }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2 text-base text-brand"
    >
      <span aria-hidden="true" className="mt-0.5 text-lg leading-none">
        ⚠
      </span>
      <span>{children}</span>
    </p>
  );
}
