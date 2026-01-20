
import React from 'react';
import { Task, TaskAction } from '../types';
import { TaskItem } from './TaskItem';
import { useLocalization } from '../localization/LocalizationContext';

interface TaskColumnProps {
  tasks: Task[];
  onTaskAction: (taskId: string, action: TaskAction, subtaskId?: string) => void;
}

export const TaskColumn: React.FC<TaskColumnProps> = ({ tasks, onTaskAction }) => {
  const { t } = useLocalization();

  if (tasks.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 py-10">
        <p>{t('noActiveDirectives')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map(task => (
        <TaskItem key={task.id} task={task} onTaskAction={onTaskAction} />
      ))}
    </div>
  );
};