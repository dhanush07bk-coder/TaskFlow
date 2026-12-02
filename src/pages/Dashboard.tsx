import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { StatsCard } from '../components/StatsCard';
import { TaskCard } from '../components/TaskCard';
import { Task, Project, TaskCategory, TaskStatus } from '../services/taskService';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

interface DashboardProps {
  tasks: Task[];
  projects: Project[];
  onOpenNewTaskModal: () => void;
  onSelectTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  onRefreshTasks: () => void;
}

const CATEGORY_DOTS: { category: TaskCategory; dotClass: string }[] = [
  { category: 'Studies', dotClass: 'bg-info' },
  { category: 'Development', dotClass: 'bg-light-secondary dark:bg-dark-secondary' },
  { category: 'Personal', dotClass: 'bg-caramel' },
  { category: 'Other', dotClass: 'bg-muted-coffee' },
];

export function Dashboard({
  tasks,
  onOpenNewTaskModal,
  onSelectTask,
  onDeleteTask,
  onUpdateTaskStatus,
  onRefreshTasks,
}: DashboardProps) {
  const { user } = useAuth();

  // Supabase Realtime Subscription
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel('tasks-realtime-channel')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          onRefreshTasks();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, onRefreshTasks]);

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const mobileDateStr = now.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const firstName = user?.name?.split(' ')[0] || 'Friend';

  const totalTasks = tasks.length;
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const pendingCount = tasks.filter((t) => t.status !== 'Completed').length;
  const overdueCount = tasks.filter(
    (t) => t.due_date && t.due_date < todayStr && t.status !== 'Completed'
  ).length;
  const completionRate = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const todaysActiveTasks = tasks.filter(
    (t) => t.due_date === todayStr && t.status !== 'Completed'
  );
  const focusTasks =
    todaysActiveTasks.length > 0
      ? todaysActiveTasks.slice(0, 5)
      : [...tasks]
          .sort((a, b) => {
            if (a.status === 'Completed' && b.status !== 'Completed') return 1;
            if (a.status !== 'Completed' && b.status === 'Completed') return -1;
            return (a.due_date || '9999-12-31').localeCompare(b.due_date || '9999-12-31');
          })
          .slice(0, 5);

  const upcomingDeadlines = [...tasks]
    .filter((t) => t.status !== 'Completed' && t.due_date)
    .sort((a, b) => a.due_date.localeCompare(b.due_date))
    .slice(0, 4);

  const activeCategoryCount = new Set(tasks.map((t) => t.category)).size || 4;

  return (
    <div className="flex flex-col gap-gutter-md lg:gap-gutter-lg">
      {/* Welcome Banner */}
      <section className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline rounded-md p-gutter-md lg:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs max-w-prose">
          <p className="lg:hidden font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {mobileDateStr}
          </p>
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface dark:text-dark-on-surface">
            Welcome back, {firstName}!
          </h1>
          <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            Your morning brew is ready. You have{' '}
            <span className="font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {todaysActiveTasks.length}
            </span>{' '}
            {todaysActiveTasks.length === 1 ? 'task' : 'tasks'} lined up for today—steady progress beats rushing.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewTaskModal}
          className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-opacity shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">Add Task</span>
        </button>
      </section>

      {/* Statistics Grid */}
      <section aria-label="Task statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm sm:gap-gutter-md items-stretch">
        <StatsCard
          title="Total tasks"
          value={totalTasks}
          subtitle={`Across ${activeCategoryCount} categories`}
          iconName="inventory_2"
        />
        <StatsCard
          title="Completed tasks"
          value={completedCount}
          subtitle={totalTasks > 0 ? `${completionRate}% of all tasks` : 'Ready to brew'}
          subtitleTone="secondary"
          iconName="check_circle"
          iconClassName="text-light-secondary dark:text-dark-secondary"
        />
        <StatsCard
          title="Pending tasks"
          value={pendingCount}
          subtitle={overdueCount > 0 ? `${overdueCount} overdue item${overdueCount > 1 ? 's' : ''}` : 'All on schedule'}
          subtitleTone={overdueCount > 0 ? 'error' : 'default'}
          iconName="schedule"
          iconClassName="text-caramel dark:text-dark-primary"
        />
        <StatsCard
          title="Productivity progress"
          value={`${completionRate}%`}
          iconName="trending_up"
          iconClassName="text-light-secondary dark:text-dark-secondary"
          progressPercent={completionRate}
        />
      </section>

      {/* Main Split: Today's Focus + Upcoming Deadlines & Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
        {/* Today's Focus */}
        <section className="lg:col-span-2 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Today&apos;s focus
            </h2>
            <Link
              to="/tasks"
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
            >
              View all tasks
            </Link>
          </div>

          {focusTasks.length === 0 ? (
            <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[32px] text-caramel" aria-hidden="true">
                local_cafe
              </span>
              <p className="font-headline text-headline-sm">Your café table is clear.</p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Add your first task to start tracking today&apos;s focus.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {focusTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={onSelectTask}
                  onDelete={onDeleteTask}
                  onUpdateStatus={onUpdateTaskStatus}
                />
              ))}
            </div>
          )}
        </section>

        {/* Right Column: Upcoming Deadlines & Categories */}
        <aside className="flex flex-col gap-gutter-lg">
          <section className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Upcoming deadlines
              </h2>
              <Link
                to="/upcoming"
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                Calendar
              </Link>
            </div>
            {upcomingDeadlines.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No upcoming deadlines scheduled.
              </p>
            ) : (
              <ul className="flex flex-col gap-gutter-sm">
                {upcomingDeadlines.map((task, idx) => {
                  const d = new Date(`${task.due_date}T00:00:00`);
                  const dateLabel = Number.isNaN(d.getTime())
                    ? task.due_date
                    : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                  const isLast = idx === upcomingDeadlines.length - 1;
                  return (
                    <li
                      key={task.id}
                      onClick={() => onSelectTask(task)}
                      className={`flex items-center justify-between py-2 cursor-pointer hover:opacity-80 ${
                        isLast ? '' : 'border-b border-light-outline-variant dark:border-dark-outline-variant'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-title text-body-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {task.title}
                        </p>
                        <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {task.category}
                        </p>
                      </div>
                      <span
                        className={`font-label text-label-md tabular-nums shrink-0 ${
                          task.due_date < todayStr
                            ? 'text-error'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {dateLabel}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Categories
              </h2>
              <Link
                to="/categories"
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                Manage
              </Link>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {CATEGORY_DOTS.map(({ category, dotClass }) => {
                const count = tasks.filter(
                  (t) => t.category === category && t.status !== 'Completed'
                ).length;
                return (
                  <Link
                    key={category}
                    to={`/tasks?category=${encodeURIComponent(category)}`}
                    className="flex items-center justify-between text-body-sm hover:opacity-80"
                  >
                    <span className="flex items-center gap-gutter-sm">
                      <span className={`w-2.5 h-2.5 rounded-full ${dotClass}`} />
                      <span>{category}</span>
                    </span>
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {count} active
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
