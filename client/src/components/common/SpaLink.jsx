import React from 'react';
import { Link } from 'react-router-dom';
import { useSpaNavigate } from '../../utils/useSpaNavigate.js';

/**
 * Drop-in React Router Link enhanced with Same-Document View Transitions for SPA navigation.
 */
export default function SpaLink({ to, onClick, children, ...props }) {
  const spaNavigate = useSpaNavigate();

  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey ||
      props.target === '_blank'
    ) {
      return;
    }
    e.preventDefault();
    spaNavigate(to);
  };

  return (
    <Link to={to} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
