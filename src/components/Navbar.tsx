import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Task } from '../services/taskService';

interface NavbarProps {
  onOpenNewTaskModal: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  tasks: Task[];
  onSelectTask?: (task: Task) => void;
}

export function Navbar({ searchQuery, setSearchQuery, tasks, onSelectTask }: NavbarProps) {
  const { user, darkMode, toggleDarkMode } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] || 'Friend';
  const formattedDate = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const todayStr = now.toISOString().split('T')[0];
  const notificationTasks = tasks
    .filter(
      (t) =>
        t.status !== 'Completed' &&
        (t.reminder_enabled || (t.due_date && t.due_date <= todayStr))
    )
    .slice(0, 5);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate('/tasks');
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface transition-colors">
      <div className="h-14 lg:h-16 px-gutter-md lg:px-gutter-xl flex items-center justify-between gap-gutter-md">
        {/* Mobile Brand Header (< lg) */}
        <Link to="/" className="flex lg:hidden items-center gap-gutter-sm min-w-0">
          <div className="w-8 h-8 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              local_cafe
            </span>
          </div>
          <span className="font-headline text-headline-sm truncate">TaskFlow Café</span>
        </Link>

        {/* Desktop Greeting & Date (lg+) */}
        <div className="hidden lg:block min-w-0">
          <p className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
            {greeting}, {firstName}
          </p>
          <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {formattedDate}
          </p>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-gutter-xs sm:gap-gutter-md relative">
          <label className="hidden sm:flex flex-col w-56 lg:w-72">
            <span className="sr-only">Search tasks</span>
            <div className="relative flex items-center">
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search tasks or categories..."
                className="w-full rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface pl-9 pr-3 py-1.5 text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-caramel dark:focus:border-dark-primary focus:ring-1 focus:ring-caramel dark:focus:ring-dark-primary focus:outline-none"
              />
            </div>
          </label>

          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => setShowMobileSearch((prev) => !prev)}
            aria-label="Search"
            className="sm:hidden w-10 h-10 inline-flex items-center justify-center rounded-[8px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              search
            </span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Switch to Warm Cream theme' : 'Switch to Dark Coffee theme'}
            title={darkMode ? 'Switch to Warm Cream' : 'Switch to Dark Coffee'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-[8px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {darkMode ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {/* Notifications */}
          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            aria-label="Notifications"
            className="relative w-9 h-9 inline-flex items-center justify-center rounded-[8px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              notifications
            </span>
            {notificationTasks.length > 0 && (
              <span
                role="status"
                aria-label="Unread notifications"
                className="absolute top-2 right-2 w-2 h-2 rounded-full bg-caramel dark:bg-dark-primary"
              />
            )}
          </button>

          {/* Profile Avatar */}
          {user && (
            <Link to="/settings" title="Account & Settings" className="shrink-0">
              <img
                src={user.avatar}
                alt={user.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/src/assets/images/cat_cafe_mascot_1795509148972.jpg';
                }}
                className="w-8 h-8 rounded-full object-cover border border-light-outline dark:border-dark-outline"
              />
            </Link>
          )}

          {/* Notifications Popover */}
          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline rounded-md shadow-lg p-gutter-md z-40 space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-headline text-headline-sm">Café Reminders</span>
                <button
                  type="button"
                  onClick={() => setShowNotifications(false)}
                  className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface"
                >
                  Close
                </button>
              </div>
              {notificationTasks.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-2">
                  All caught up—no overdue tasks or active reminders.
                </p>
              ) : (
                <ul className="space-y-2 max-h-64 overflow-y-auto">
                  {notificationTasks.map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setShowNotifications(false);
                          if (onSelectTask) {
                            onSelectTask(t);
                          } else {
                            navigate('/tasks');
                          }
                        }}
                        className="w-full text-left p-2 rounded-[8px] hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                      >
                        <p className="font-title text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                          {t.title}
                        </p>
                        <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {t.due_date && t.due_date < todayStr ? `Overdue · ${t.due_date}` : `Due ${t.due_date || 'soon'}`}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Expandable Mobile Search Bar */}
      {showMobileSearch && (
        <div className="sm:hidden px-gutter-md pb-gutter-sm">
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search tasks or categories..."
              className="w-full min-h-[40px] rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface pl-9 pr-3 py-1.5 text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:outline-none"
            />
          </div>
        </div>
      )}
    </header>
  );
}
