import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Task } from '../services/taskService';

interface SidebarProps {
  tasks: Task[];
}

export function Sidebar({ tasks }: SidebarProps) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const currentFilter = searchParams.get('filter');

  const todayStr = new Date().toISOString().split('T')[0];
  const activeCount = tasks.filter((t) => t.status !== 'Completed').length;
  const todayCount = tasks.filter((t) => t.due_date === todayStr && t.status !== 'Completed').length;

  const isPathActive = (path: string, filter?: string) => {
    if (filter) {
      return location.pathname === path && currentFilter === filter;
    }
    if (path === '/tasks') {
      return location.pathname === '/tasks' && !currentFilter;
    }
    return location.pathname === path;
  };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: 'dashboard', active: isPathActive('/') },
    {
      to: '/tasks',
      label: 'My Tasks',
      icon: 'checklist',
      badge: activeCount,
      badgePill: true,
      active: isPathActive('/tasks'),
    },
    {
      to: '/tasks?filter=today',
      label: 'Today',
      icon: 'today',
      badge: todayCount,
      badgePill: false,
      active: isPathActive('/tasks', 'today'),
    },
    { to: '/upcoming', label: 'Upcoming', icon: 'calendar_month', active: isPathActive('/upcoming') },
    {
      to: '/tasks?filter=completed',
      label: 'Completed',
      icon: 'task_alt',
      active: isPathActive('/tasks', 'completed'),
    },
    { to: '/categories', label: 'Categories', icon: 'sell', active: isPathActive('/categories') },
    { to: '/settings', label: 'Settings', icon: 'settings', active: isPathActive('/settings') },
  ];

  return (
    <aside className="hidden lg:flex lg:w-64 shrink-0 bg-light-surface-container dark:bg-dark-surface-container border-r border-light-outline dark:border-dark-outline min-h-screen flex-col justify-between p-gutter-lg select-none">
      <div className="flex flex-col gap-gutter-xl">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-gutter-sm group">
          <div className="w-9 h-9 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              local_cafe
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
              TaskFlow
            </span>
            <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              A little café for your busy mind.
            </span>
          </div>
        </Link>

        {/* Navigation */}
        <nav aria-label="Main navigation" className="flex flex-col gap-gutter-xs">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              aria-current={item.active ? 'page' : undefined}
              className={`flex items-center justify-between px-3 py-2 rounded-[8px] transition-colors ${item.active
                  ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high border border-transparent'
                }`}
            >
              <span className="flex items-center gap-gutter-sm">
                <span
                  className={`material-symbols-outlined text-[19px] ${item.active ? 'text-light-primary dark:text-dark-primary' : ''
                    }`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-label text-label-lg">{item.label}</span>
              </span>
              {typeof item.badge === 'number' &&
                (item.badgePill ? (
                  <span
                    role="status"
                    className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-sm tabular-nums"
                  >
                    {item.badge}
                  </span>
                ) : (
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {item.badge}
                  </span>
                ))}
            </Link>
          ))}
        </nav>
      </div>

      {/* User Profile */}
      {user && (
        <div className="pt-gutter-md border-t border-light-outline dark:border-dark-outline flex items-center justify-between gap-gutter-sm">
          <Link to="/settings" className="flex items-center gap-gutter-sm min-w-0 flex-1">
            <img
              src={user.avatar}
              alt={user.name}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/src/assets/images/cat_cafe_mascot_1795509148972.jpg';
              }}
              className="w-9 h-9 rounded-full object-cover border border-light-outline dark:border-dark-outline shrink-0"
            />
            <div className="min-w-0">
              <p className="font-title text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                {user.name}
              </p>
              <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {user.role}
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={signOut}
            title="Sign Out"
            aria-label="Sign Out"
            className="p-1.5 rounded-[8px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-error hover:bg-error-container/60 transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              logout
            </span>
          </button>
        </div>
      )}
    </aside>
  );
}
