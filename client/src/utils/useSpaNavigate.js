import { useCallback } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { runViewTransition } from './viewTransition.js';

/**
 * Navigation hook that wraps React Router transitions in document.startViewTransition
 * and manages accessible focus routing to the main landmark after the DOM updates.
 */
export function useSpaNavigate() {
  const navigate = useNavigate();

  return useCallback(
    (to, options) => {
      runViewTransition(
        () => {
          flushSync(() => {
            navigate(to, options);
          });
        },
        () => {
          const mainEl = document.getElementById('spa-main-content');
          mainEl?.focus({ preventScroll: true });
        }
      );
    },
    [navigate]
  );
}
