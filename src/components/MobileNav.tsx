import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

export function MobileNav() {
  const location = useLocation();

  const items = [
    { to: '/', label: 'Home', icon: 'dashboard', active: location.pathname === '/' },
    {
      to: '/tasks',
      label: 'Tasks',
      icon: 'checklist',
      active: location.pathname === '/tasks' || location.pathname === '/categories',
    },
    { to: '/upcoming', label: 'Calendar', icon: 'calendar_month', active: location.pathname === '/upcoming' },
    { to: '/settings', label: 'Settings', icon: 'settings', active: location.pathname === '/settings' },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline dark:border-dark-outline grid grid-cols-4"
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
            item.active
              ? 'text-light-primary dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {item.icon}
          </span>
          <span className="font-label text-label-sm">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
