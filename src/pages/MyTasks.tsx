import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Task, Project, TaskCategory, TaskStatus } from '../services/taskService';
import { TaskCard } from '../components/TaskCard';

interface MyTasksProps {
  tasks: Task[];
  projects: Project[];
  onOpenNewTaskModal: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  searchQuery: string;
  setSearchQuery?: (q: string) => void;
}

const PRIORITY_RANK: Record<string, number> = {
  Urgent: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

export function MyTasks({
  tasks,
  onOpenNewTaskModal,
  onEditTask,
  onDeleteTask,
  onUpdateTaskStatus,
  searchQuery,
  setSearchQuery,
}: MyTasksProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const urlFilter = params.get('filter'); // 'today' | 'completed' | null
  const urlCategory = params.get('category');

  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>(urlCategory || 'all');
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'due_date' | 'priority' | 'title'>('due_date');

  useEffect(() => {
    setSelectedCategoryFilter(urlCategory || 'all');
  }, [urlCategory]);

  const categories: TaskCategory[] = ['Studies', 'Development', 'Personal', 'Other'];
  const todayStr = new Date().toISOString().split('T')[0];

  const filteredTasks = tasks
    .filter((t) => {
      if (urlFilter === 'today' && (t.due_date !== todayStr || t.status === 'Completed')) {
        return false;
      }
      if (urlFilter === 'completed' && t.status !== 'Completed') {
        return false;
      }
      const matchesSearch =
        (t.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.tags || []).some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory =
        selectedCategoryFilter === 'all' || t.category === selectedCategoryFilter;
      const matchesPriority =
        selectedPriorityFilter === 'all' || t.priority === selectedPriorityFilter;
      return matchesSearch && matchesCategory && matchesPriority;
    })
    .sort((a, b) => {
      if (sortBy === 'priority') {
        return (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9);
      }
      if (sortBy === 'title') {
        return (a.title || '').localeCompare(b.title || '');
      }
      return (a.due_date || '9999-12-31').localeCompare(b.due_date || '9999-12-31');
    });

  const handleCategoryChange = (cat: string) => {
    setSelectedCategoryFilter(cat);
    if (urlCategory) {
      const next = new URLSearchParams(location.search);
      if (cat === 'all') {
        next.delete('category');
      } else {
        next.set('category', cat);
      }
      navigate(`/tasks${next.toString() ? `?${next.toString()}` : ''}`, { replace: true });
    }
  };

  const hasActiveFilters =
    selectedCategoryFilter !== 'all' ||
    selectedPriorityFilter !== 'all' ||
    Boolean(searchQuery.trim()) ||
    Boolean(urlFilter);

  const clearAllFilters = () => {
    setSelectedCategoryFilter('all');
    setSelectedPriorityFilter('all');
    if (setSearchQuery) setSearchQuery('');
    if (location.search) navigate('/tasks', { replace: true });
  };

  const pageTitle =
    urlFilter === 'today'
      ? 'Today'
      : urlFilter === 'completed'
      ? 'Completed Tasks'
      : 'My Tasks';

  const pageSubtitle =
    urlFilter === 'today'
      ? 'Tasks scheduled for today—take them one sip at a time.'
      : urlFilter === 'completed'
      ? 'Everything you have already brewed and finished.'
      : 'Organize, filter, and brew through your priorities.';

  return (
    <div className="flex flex-col gap-gutter-md lg:gap-gutter-lg">
      {/* Page Title & Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface dark:text-dark-on-surface">
            {pageTitle}
          </h1>
          <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {pageSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewTaskModal}
          className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-opacity shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">Add Task</span>
        </button>
      </div>

      {/* Mobile Search & Filter Chips (< sm) */}
      <div className="flex sm:hidden flex-col gap-gutter-sm">
        {setSearchQuery && (
          <label className="relative flex items-center">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="w-full min-h-[44px] rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low pl-9 pr-3 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-caramel focus:outline-none"
            />
          </label>
        )}
        <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`px-3 py-1.5 rounded-full font-label text-label-md shrink-0 ${
              selectedCategoryFilter === 'all'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface'
            }`}
          >
            All ({tasks.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`px-3 py-1.5 rounded-full font-label text-label-md shrink-0 ${
                selectedCategoryFilter === cat
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Filter & View Toolbar */}
      <section
        aria-label="Task filters and sorting"
        className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            aria-label="Filter by category"
            value={selectedCategoryFilter}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="hidden sm:block rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-1.5 font-label text-label-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={selectedPriorityFilter}
            onChange={(e) => setSelectedPriorityFilter(e.target.value)}
            className="rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-1.5 font-label text-label-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="Urgent">Urgent</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            aria-label="Sort tasks"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'due_date' | 'priority' | 'title')}
            className="rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-1.5 font-label text-label-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel focus:outline-none"
          >
            <option value="due_date">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
            <option value="title">Sort: Title (A–Z)</option>
          </select>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            Showing {filteredTasks.length} of {tasks.length}
          </span>
          <div
            className="inline-flex rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-0.5"
            role="group"
            aria-label="View mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-1.5 rounded-sm transition-colors ${
                viewMode === 'list'
                  ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                view_list
              </span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-sm transition-colors ${
                viewMode === 'grid'
                  ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                grid_view
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Empty State or Task List/Grid */}
      {filteredTasks.length === 0 ? (
        <section className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
          <img
            src="/src/assets/images/empty_cafe_table.png"
            alt="Clean café table with coffee cup and notebook"
            className="w-48 h-36 object-cover rounded-md border border-light-outline dark:border-dark-outline"
          />
          <div className="max-w-md flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Your table is clear. Time to add something new!
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {hasActiveFilters
                ? 'No tasks match your current filters. Clear your filters or start a fresh task.'
                : 'Start your café session by adding your first task.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-gutter-md py-2 rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                Clear filters
              </button>
            )}
            <button
              type="button"
              onClick={onOpenNewTaskModal}
              className="inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span className="font-label text-label-lg">Add Task</span>
            </button>
          </div>
        </section>
      ) : (
        <section
          className={`grid gap-gutter-sm ${
            viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onUpdateStatus={onUpdateTaskStatus}
            />
          ))}
        </section>
      )}
    </div>
  );
}
