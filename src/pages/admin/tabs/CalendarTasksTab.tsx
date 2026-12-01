import React, { useState } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { TaskItem, Event } from '../../../types';
import {
  CheckSquare,
  Plus,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Edit,
  Tag,
  ArrowRight,
} from 'lucide-react';

export const CalendarTasksTab: React.FC = () => {
  const { currentUser, isCoreCouncil } = useAuth();
  const { success, error } = useToast();

  const [tasks, setTasks] = useState<TaskItem[]>(() => DataService.getTasks());
  const events = DataService.getEvents();
  const users = DataService.getUsers();

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

  // Form State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [assignedTo, setAssignedTo] = useState(currentUser?.id || users[0]?.id || '');
  const [priority, setPriority] = useState<TaskItem['priority']>('medium');
  const [dueDate, setDueDate] = useState('2026-12-10');
  const [tagsText, setTagsText] = useState('Frontend, Sprints');

  const refreshTasks = () => {
    setTasks(DataService.getTasks());
  };

  const handleOpenCreate = () => {
    setEditingTask(null);
    setTaskTitle('');
    setTaskDesc('');
    setAssignedTo(currentUser?.id || users[0]?.id || '');
    setPriority('medium');
    setDueDate('2026-12-10');
    setTagsText('Sprint, Feature');
    setShowTaskModal(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle) return;

    const assignedUser = users.find((u) => u.id === assignedTo);
    const tags = tagsText.split(',').map((t) => t.trim()).filter(Boolean);

    if (editingTask) {
      DataService.updateTask(editingTask.id, {
        title: taskTitle,
        description: taskDesc,
        assignedTo,
        assignedToName: assignedUser?.fullName,
        assignedToAvatar: assignedUser?.avatarUrl,
        priority,
        dueDate,
        tags,
      });
      success('Task Updated', `Task "${taskTitle}" updated.`);
    } else {
      DataService.createTask({
        title: taskTitle,
        description: taskDesc,
        assignedTo,
        assignedToName: assignedUser?.fullName,
        assignedToAvatar: assignedUser?.avatarUrl,
        createdBy: currentUser?.id || 'usr-001',
        divisionId: assignedUser?.divisionId || 'beta',
        priority,
        status: 'todo',
        dueDate,
        tags,
      });
      success('Task Created', `Task "${taskTitle}" assigned to ${assignedUser?.fullName}.`);
    }

    setShowTaskModal(false);
    refreshTasks();
  };

  const handleUpdateStatus = (task: TaskItem, newStatus: TaskItem['status']) => {
    DataService.updateTask(task.id, { status: newStatus });
    success('Task Progressed', `Status updated to ${newStatus}.`);
    refreshTasks();
  };

  const handleDeleteTask = (taskId: string) => {
    DataService.deleteTask(taskId);
    success('Task Deleted', 'Removed from board.');
    refreshTasks();
  };

  const columns: { id: TaskItem['status']; label: string; color: string }[] = [
    { id: 'todo', label: 'To Do', color: 'text-white/60' },
    { id: 'in_progress', label: 'In Progress', color: 'text-blue-400' },
    { id: 'review', label: 'In Review', color: 'text-yellow-400' },
    { id: 'done', label: 'Done & Shipped', color: 'text-[#FFFFFF]' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Sprint Tasks & Calendar</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Internal task board, sprint commitments, milestones, and hackathon preparation dates.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Create Task</span>
        </button>
      </div>

      {/* Kanban Task Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id);
          return (
            <div
              key={col.id}
              className="p-4 rounded-2xl border border-white/10 bg-[#0B0B0E] flex flex-col justify-between min-h-[420px]"
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-mono font-bold uppercase ${col.color}`}>
                      {col.label}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/[0.05] text-[#9CA3AF]">
                      {colTasks.length}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {colTasks.map((t) => (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-xl bg-[#141418] border border-white/[0.08] hover:border-white/20 transition-all space-y-2.5 group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-white leading-tight">
                          {t.title}
                        </span>
                        <button
                          onClick={() => handleDeleteTask(t.id)}
                          className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 p-0.5 transition-opacity"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>

                      {t.description && (
                        <p className="text-[11px] text-[#9CA3AF] leading-relaxed line-clamp-2">
                          {t.description}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-1">
                        {t.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-white/[0.04] text-[#9CA3AF]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-[#9CA3AF]">
                        <div className="flex items-center gap-1.5">
                          <img
                            src={t.assignedToAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                            alt=""
                            className="w-4 h-4 rounded-full object-cover"
                          />
                          <span className="text-white/80 truncate max-w-20">
                            {t.assignedToName?.split(' ')[0] || 'Member'}
                          </span>
                        </div>

                        <select
                          value={t.status}
                          onChange={(e) => handleUpdateStatus(t, e.target.value as any)}
                          className="bg-[#0B0B0E] border border-white/10 rounded px-1.5 py-0.5 text-[9px] text-white focus:outline-none"
                        >
                          <option value="todo">To Do</option>
                          <option value="in_progress">In Progress</option>
                          <option value="review">Review</option>
                          <option value="done">Done</option>
                        </select>
                      </div>
                    </div>
                  ))}

                  {colTasks.length === 0 && (
                    <div className="text-center py-10 text-[11px] font-mono text-white/30">
                      Empty
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Calendar Section */}
      <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-[#0B0B0E] space-y-4">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#FFFFFF]" />
            <h3 className="text-base font-bold text-white">Upcoming Community Milestones</h3>
          </div>
          <span className="text-xs font-mono text-[#9CA3AF]">Integrated Master Schedule</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {events.map((evt) => (
            <div
              key={evt.id}
              className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-2"
            >
              <div className="flex items-center justify-between text-[10px] font-mono text-[#9CA3AF]">
                <span className="text-[#FFFFFF] uppercase font-bold">{evt.type}</span>
                <span>{evt.date}</span>
              </div>
              <h4 className="text-xs font-bold text-white">{evt.title}</h4>
              <p className="text-[11px] text-[#9CA3AF] line-clamp-2">{evt.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Create Task Modal */}
      {showTaskModal && (
        <div
          onClick={() => setShowTaskModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveTask}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#111115] p-6 space-y-4 shadow-2xl relative"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white">Assign New Sprint Task</h3>
              <button
                type="button"
                onClick={() => setShowTaskModal(false)}
                className="text-[#9CA3AF] hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Task Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Implement Stereo Depth Visualizer"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Assignee</label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id} className="bg-[#0B0B0E]">
                    {u.fullName} ({u.role}) — {u.designation}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/80 block mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="low" className="bg-[#0B0B0E]">Low</option>
                  <option value="medium" className="bg-[#0B0B0E]">Medium</option>
                  <option value="high" className="bg-[#0B0B0E]">High</option>
                  <option value="critical" className="bg-[#0B0B0E]">Critical</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Target Deadline</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Description</label>
              <textarea
                rows={3}
                value={taskDesc}
                onChange={(e) => setTaskDesc(e.target.value)}
                className="w-full p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Tags (Comma separated)</label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowTaskModal(false)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#FFFFFF] text-black font-bold text-xs"
              >
                Assign Task
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
