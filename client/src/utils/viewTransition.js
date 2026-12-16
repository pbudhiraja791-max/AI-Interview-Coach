/**
 * Starts a same-document SPA view transition when supported and motion is enabled,
 * falling back cleanly to an immediate update in unsupported browsers or reduced motion.
 */
export function runViewTransition(updateFn, onFinished) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typeof document === 'undefined' || !document.startViewTransition || prefersReduced) {
    updateFn();
    if (onFinished) {
      requestAnimationFrame(() => onFinished());
    }
    return;
  }

  const transition = document.startViewTransition(() => {
    updateFn();
  });

  if (onFinished) {
    transition.finished.finally(() => {
      onFinished();
    });
  }
}
