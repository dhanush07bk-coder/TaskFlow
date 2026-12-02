import React from 'react';
import { Task, TaskStatus } from '../services/taskService';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onUpdateStatus?: (taskId: string, newStatus: TaskStatus) => void;
}

export function formatTaskDueLabel(task: Task, todayStr: string): { label: string; isOverdue: boolean } {
  if (task.status === 'Completed') {
    return { label: 'Completed', isOverdue: false };
  }
  if (!task.due_date) {
    return { label: 'No due date', isOverdue: false };
  }
  const dateObj = new Date(`${task.due_date}T00:00:00`);
  const shortDate = Number.isNaN(dateObj.getTime())
    ? task.due_date
    : dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  const reminderTime =
    task.reminder_enabled && task.reminder_at
      ? new Date(task.reminder_at).toLocaleTimeString(undefined, {
          hour: 'numeric',
          minute: '2-digit',
        })
      : '';

  if (task.due_date < todayStr) {
    return { label: `Overdue · ${shortDate}`, isOverdue: true };
  }
  if (task.due_date === todayStr) {
    return {
      label: reminderTime ? `Today, ${reminderTime}` : 'Today',
      isOverdue: false,
    };
  }
  return {
    label: reminderTime ? `${shortDate}, ${reminderTime}` : shortDate,
    isOverdue: false,
  };
}

export function getPriorityBadgeClasses(priority: string): string {
  switch (priority) {
    case 'Urgent':
      return 'bg-error-container text-on-error-container';
    case 'High':
      return 'bg-warning-container text-on-warning-container';
    case 'Medium':
      return 'bg-info-container text-on-info-container';
    default:
      return 'bg-success-container text-on-success-container';
  }
}

export function getCategoryBadgeClasses(category: string): string {
  switch (category) {
    case 'Studies':
      return 'bg-info-container text-on-info-container';
    case 'Development':
      return 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';
    case 'Personal':
      return 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container';
    default:
      return 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface';
  }
}

export function TaskCard({ task, onEdit, onDelete, onUpdateStatus }: TaskCardProps) {
  const isCompleted = task.status === 'Completed';
  const todayStr = new Date().toISOString().split('T')[0];
  const { label: dueLabel, isOverdue } = formatTaskDueLabel(task, todayStr);

  const completedSubtasks = task.subtasks?.filter((s) => s.completed).length || 0;
  const totalSubtasks = task.subtasks?.length || 0;

  return (
    <article
      className={`bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-md p-gutter-md flex flex-col gap-gutter-sm transition-colors ${
        isOverdue
          ? 'border border-error'
          : 'border border-light-outline dark:border-dark-outline hover:border-caramel dark:hover:border-dark-primary'
      }`}
    >
      <header className="flex items-start justify-between gap-gutter-sm">
        <div className="flex items-start gap-gutter-sm min-w-0">
          {onUpdateStatus && (
            <input
              type="checkbox"
              checked={isCompleted}
              onChange={() =>
                onUpdateStatus(task.id, isCompleted ? 'Pending' : 'Completed')
              }
              aria-label={`Mark ${task.title} ${isCompleted ? 'pending' : 'complete'}`}
              className="mt-1 h-5 w-5 sm:h-4 sm:w-4 rounded-sm border-light-outline dark:border-dark-outline text-light-secondary dark:text-dark-secondary focus:ring-caramel bg-light-surface dark:bg-dark-surface cursor-pointer shrink-0"
            />
          )}
          <div className="min-w-0">
            <h3
              className={`font-title text-title-md text-light-on-surface dark:text-dark-on-surface ${
                isCompleted ? 'line-through opacity-75' : ''
              }`}
            >
              {task.title}
            </h3>
            {task.description && (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2 mt-0.5">
                {task.description}
              </p>
            )}
          </div>
        </div>
        <span
          className={`font-label text-label-sm px-2.5 py-0.5 rounded-full shrink-0 ${getPriorityBadgeClasses(
            task.priority
          )}`}
        >
          {task.priority}
        </span>
      </header>

      {totalSubtasks > 0 && (
        <div className="flex items-center gap-gutter-sm text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant pl-6">
          <span>
            Subtasks {completedSubtasks}/{totalSubtasks}
          </span>
          <div className="flex-1 max-w-[140px] h-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
            <div
              className="h-full bg-light-secondary dark:bg-dark-secondary rounded-full"
              style={{ width: `${Math.round((completedSubtasks / totalSubtasks) * 100)}%` }}
            />
          </div>
        </div>
      )}

      <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex-wrap">
        <div className="flex items-center gap-gutter-sm flex-wrap">
          <span
            className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${getCategoryBadgeClasses(
              task.category
            )}`}
          >
            {task.category}
          </span>
          <span
            className={`font-label text-label-md tabular-nums ${
              isOverdue
                ? 'text-error'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {dueLabel}
          </span>
          {task.status === 'In Progress' && (
            <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant">
              In Progress
            </span>
          )}
        </div>

        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            className="w-9 h-9 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-[8px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              edit
            </span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            aria-label={`Delete ${task.title}`}
            className="w-9 h-9 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-[8px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-error hover:bg-error-container transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              delete
            </span>
          </button>
        </div>
      </footer>
    </article>
  );
}
