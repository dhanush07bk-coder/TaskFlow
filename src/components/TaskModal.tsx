import React, { useState, useEffect } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import { Task, Subtask, Project, TaskCategory, TaskStatus, TaskPriority, taskService } from '../services/taskService';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskData: Partial<Task>) => Promise<void> | void;
  initialTask?: Task | null;
  projects: Project[];
}

export function TaskModal({ isOpen, onClose, onSave, initialTask, projects }: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('Pending');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [category, setCategory] = useState<TaskCategory>('Development');
  const [projectId, setProjectId] = useState(projects[0]?.id || 'proj-1');
  const [dueDate, setDueDate] = useState('');
  const [estimatedHours, setEstimatedHours] = useState(4);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderAt, setReminderAt] = useState('');
  const [reminderPreset, setReminderPreset] = useState<'none' | '30m' | '1h' | 'morning' | 'custom'>('none');
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [aiSummary, setAiSummary] = useState('');
  const [error, setError] = useState('');

  const categories: TaskCategory[] = ['Studies', 'Development', 'Personal', 'Other'];

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setStatus(initialTask.status || 'Pending');
      setPriority(initialTask.priority || 'Medium');
      setCategory(initialTask.category || 'Development');
      setProjectId(initialTask.projectId || projects[0]?.id || 'proj-1');
      setDueDate(initialTask.due_date || new Date().toISOString().split('T')[0]);
      setEstimatedHours(initialTask.estimated_hours ?? 4);
      setReminderEnabled(initialTask.reminder_enabled || false);
      setReminderAt(initialTask.reminder_at ? initialTask.reminder_at.slice(0, 16) : '');
      setReminderPreset(initialTask.reminder_enabled ? 'custom' : 'none');
      setSubtasks(initialTask.subtasks || []);
      setTags(initialTask.tags || []);
      setAiSummary('');
    } else {
      setTitle('');
      setDescription('');
      setStatus('Pending');
      setPriority('Medium');
      setCategory('Development');
      setProjectId(projects[0]?.id || 'proj-1');
      setDueDate(new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);
      setEstimatedHours(4);
      setReminderEnabled(false);
      setReminderAt('');
      setReminderPreset('none');
      setSubtasks([]);
      setTags(['Café']);
      setAiSummary('');
    }
    setIsSaving(false);
    setError('');
  }, [isOpen, initialTask, projects]);

  if (!isOpen) return null;

  const handleReminderPresetChange = (preset: 'none' | '30m' | '1h' | 'morning' | 'custom') => {
    setReminderPreset(preset);
    if (preset === 'none') {
      setReminderEnabled(false);
      setReminderAt('');
      return;
    }
    setReminderEnabled(true);
    const baseDate = dueDate || new Date().toISOString().split('T')[0];
    if (preset === 'morning') {
      setReminderAt(`${baseDate}T08:30`);
    } else if (preset === '30m') {
      setReminderAt(`${baseDate}T13:30`);
    } else if (preset === '1h') {
      setReminderAt(`${baseDate}T13:00`);
    }
  };

  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    setSubtasks([
      ...subtasks,
      { id: 'sub-' + Date.now(), title: newSubtaskTitle.trim(), completed: false, hours: 2 },
    ]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter((s) => s.id !== id));
  };

  const handleAddTag = () => {
    if (!newTag.trim() || tags.includes(newTag.trim())) return;
    setTags([...tags, newTag.trim()]);
    setNewTag('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleAiBreakdown = async () => {
    if (!title.trim()) {
      setError('Please enter a task title before asking AI to break it down.');
      return;
    }
    setIsAiLoading(true);
    setError('');
    try {
      const data = await taskService.breakdownTaskWithAI(title, description);
      if (data.summary) setAiSummary(data.summary);
      if (data.estimatedTotalHours) setEstimatedHours(data.estimatedTotalHours);
      if (data.suggestedPriority) setPriority(data.suggestedPriority as TaskPriority);
      if (data.subtasks && Array.isArray(data.subtasks)) {
        const newSubs: Subtask[] = data.subtasks.map((st: any, idx: number) => ({
          id: 'ai-sub-' + Date.now() + '-' + idx,
          title: st.title,
          completed: false,
          hours: st.hours || 2,
        }));
        setSubtasks(newSubs);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate AI breakdown');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required');
      return;
    }
    setIsSaving(true);
    setError('');
    try {
      await onSave({
        title,
        description,
        status,
        priority,
        category,
        projectId,
        due_date: dueDate,
        estimated_hours: estimatedHours,
        reminder_enabled: reminderEnabled,
        reminder_at: reminderEnabled && reminderAt ? new Date(reminderAt).toISOString() : null,
        subtasks,
        tags,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save task');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-espresso/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-gutter-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-lg w-full max-w-lg p-gutter-md sm:p-gutter-lg shadow-lg my-8 max-h-[90vh] overflow-y-auto">
        <header className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <h2 id="task-modal-title" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {initialTask ? 'Edit Task' : 'Add New Task'}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {initialTask
                ? 'Update details, priority, or reminder timing.'
                : 'Set your focus for the next café session.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-9 h-9 inline-flex items-center justify-center rounded-[8px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {error && (
          <div className="mt-gutter-md p-3 rounded-[8px] border border-error bg-error-container text-on-error-container text-body-sm" role="alert">
            {error}
          </div>
        )}

        {aiSummary && (
          <div className="mt-gutter-md p-3 rounded-[8px] border border-caramel bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-body-sm flex items-start gap-2">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-title text-label-md block">Café AI Barista Suggestion</span>
              {aiSummary}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="py-gutter-md flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <label htmlFor="task-title-input" className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Task title *
              </label>
              <button
                type="button"
                onClick={handleAiBreakdown}
                disabled={isAiLoading}
                className="inline-flex items-center gap-1 font-label text-label-md text-light-primary dark:text-dark-primary hover:underline disabled:opacity-50"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isAiLoading ? 'animate-spin' : ''}`} />
                <span>{isAiLoading ? 'Brewing...' : 'AI Breakdown'}</span>
              </button>
            </div>
            <input
              id="task-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Review API rate-limiter PR"
              required
              className="w-full min-h-[44px] sm:min-h-0 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:ring-1 focus:ring-caramel focus:outline-none"
            />
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Description</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add helpful context or links..."
              rows={3}
              className="w-full rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:ring-1 focus:ring-caramel focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="w-full min-h-[44px] sm:min-h-0 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:ring-1 focus:ring-caramel focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Priority</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full min-h-[44px] sm:min-h-0 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:ring-1 focus:ring-caramel focus:outline-none"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full min-h-[44px] sm:min-h-0 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:ring-1 focus:ring-caramel focus:outline-none"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Due date</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-h-[44px] sm:min-h-0 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:ring-1 focus:ring-caramel focus:outline-none tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Reminder</span>
              <select
                value={reminderPreset}
                onChange={(e) => handleReminderPresetChange(e.target.value as any)}
                className="w-full min-h-[44px] sm:min-h-0 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:ring-1 focus:ring-caramel focus:outline-none"
              >
                <option value="none">No reminder</option>
                <option value="30m">30 minutes before</option>
                <option value="1h">1 hour before</option>
                <option value="morning">Morning of due date</option>
                <option value="custom">Custom date &amp; time</option>
              </select>
            </label>
          </div>

          {reminderEnabled && (
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Reminder date &amp; time</span>
              <input
                type="datetime-local"
                value={reminderAt}
                onChange={(e) => {
                  setReminderPreset('custom');
                  setReminderAt(e.target.value);
                }}
                className="w-full min-h-[44px] sm:min-h-0 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:outline-none tabular-nums"
              />
            </label>
          )}

          {/* Project & Estimated Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Project</span>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full min-h-[44px] sm:min-h-0 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:outline-none"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Estimated hours</span>
              <input
                type="number"
                min={0}
                max={100}
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(Number(e.target.value))}
                className="w-full min-h-[44px] sm:min-h-0 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:outline-none tabular-nums"
              />
            </label>
          </div>

          {/* Subtasks Checklist */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Subtasks</span>
            {subtasks.length > 0 && (
              <div className="space-y-1.5 mb-1">
                {subtasks.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-1.5"
                  >
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sub.completed}
                        onChange={() =>
                          setSubtasks(
                            subtasks.map((s) =>
                              s.id === sub.id ? { ...s, completed: !s.completed } : s
                            )
                          )
                        }
                        className="h-4 w-4 rounded-sm border-light-outline text-light-secondary focus:ring-caramel"
                      />
                      <span className={`text-body-sm ${sub.completed ? 'line-through opacity-60' : ''}`}>
                        {sub.title}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(sub.id)}
                      aria-label={`Remove subtask ${sub.title}`}
                      className="text-light-on-surface-variant hover:text-error"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-gutter-sm">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                placeholder="Add subtask..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                className="flex-1 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-1.5 text-body-sm focus:border-caramel focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="px-3 py-1.5 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container font-label text-label-md hover:opacity-90"
              >
                Add
              </button>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Tags</span>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-1">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-sm"
                  >
                    <span>#{tag}</span>
                    <button type="button" onClick={() => handleRemoveTag(tag)} className="hover:text-error">
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-gutter-sm">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Add tag..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                className="flex-1 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-1.5 text-body-sm focus:border-caramel focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-1.5 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container font-label text-label-md hover:opacity-90"
              >
                Add Tag
              </button>
            </div>
          </div>

          <footer className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-gutter-sm pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-[8px] bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-label text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 font-label text-label-lg disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Task'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
