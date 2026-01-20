
import React, { useState } from 'react';
import { Task, TaskAction, HabitType } from '../types';
import { ChevronDownIcon, CheckCircleIcon, PlusIcon, MinusIcon, TrashIcon, FireIcon } from './Icons';
import { useLocalization } from '../localization/LocalizationContext';

interface TaskItemProps {
  task: Task;
  onTaskAction: (taskId: string, action: TaskAction, subtaskId?: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onTaskAction }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { t } = useLocalization();

  const getStyleBasedOnValue = (value: number) => {
      // Logic for colors based on value
      // > 5: Cyan (Stable)
      // 0 to 5: Green (Normal)
      // -5 to -1: Yellow (Warning)
      // < -5: Red (Critical)
      
      const val = value || 0;

      if (val > 5) {
          return {
              border: 'border-cyan-500',
              bg: 'bg-gray-900/50',
              text: 'text-cyan-400',
              shadow: 'shadow-[0_0_10px_rgba(6,182,212,0.1)]',
              animation: '',
              status: 'stable'
          };
      } else if (val >= 0) {
          return {
              border: 'border-lime-500',
              bg: 'bg-gray-900/50',
              text: 'text-lime-400',
              shadow: '',
              animation: '',
              status: 'normal'
          };
      } else if (val >= -5) {
          return {
              border: 'border-yellow-500',
              bg: 'bg-yellow-900/20',
              text: 'text-yellow-400',
              shadow: '',
              animation: 'animate-[pulse_3s_infinite]', // Slow pulse
              status: 'warning'
          };
      } else {
          return {
              border: 'border-red-600',
              bg: 'bg-red-900/20',
              text: 'text-red-500',
              shadow: 'shadow-[0_0_15px_rgba(220,38,38,0.3)]',
              animation: 'animate-pulse', // Fast pulse
              status: 'critical'
          };
      }
  };

  const style = getStyleBasedOnValue(task.value);

  const getBorderColor = () => {
    if (task.completed) return 'border-l-gray-500';
    return `border-l-4 ${style.border}`;
  };

  const renderHabitActions = () => (
    <>
      {(task.habitType === HabitType.Positive || task.habitType === HabitType.Dual) && (
        <button onClick={() => onTaskAction(task.id, 'complete')} className="bg-lime-500/80 hover:bg-lime-500 p-2 transition-colors">
          <PlusIcon className="w-5 h-5" />
        </button>
      )}
      {(task.habitType === HabitType.Negative || task.habitType === HabitType.Dual) && (
        <button onClick={() => onTaskAction(task.id, 'fail')} className="bg-red-500/80 hover:bg-red-500 p-2 transition-colors">
          <MinusIcon className="w-5 h-5" />
        </button>
      )}
    </>
  );

  const renderDefaultActions = () => (
    <>
      {!task.completed && (
        <button onClick={() => onTaskAction(task.id, 'complete')} className="bg-yellow-500/80 hover:bg-yellow-500 text-black font-bold p-2 text-sm uppercase transition-colors">
          {t('complete')}
        </button>
      )}
    </>
  );


  return (
    <div className={`${style.bg} border ${style.border} ${task.completed ? 'border-gray-600 opacity-60' : style.shadow + ' ' + style.animation} border-l-4 transition-all duration-300 relative overflow-hidden`}>
        
        {/* Critical Glitch Overlay */}
        {style.status === 'critical' && !task.completed && (
            <div className="absolute inset-0 bg-[url('https://media.giphy.com/media/oEI9uBYSzLpBK/giphy.gif')] opacity-5 pointer-events-none bg-cover mix-blend-overlay"></div>
        )}

        <div className="p-3 flex items-start justify-between relative z-10">
            <div className="flex-1 pr-4">
                <div className="flex flex-col gap-1">
                    {style.status === 'critical' && !task.completed && (
                        <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest animate-bounce">
                            ⚠️ {t('jackpot')} ⚠️
                        </span>
                    )}
                    <div className="flex items-center gap-3">
                        <p className={`font-bold ${task.completed ? 'line-through text-gray-500' : style.text}`}>{task.title}</p>
                        {task.streak && task.streak > 1 && (
                            <div className="flex items-center gap-1 text-orange-400 text-xs">
                                <FireIcon className="w-3 h-3" />
                                <span>x{task.streak}</span>
                            </div>
                        )}
                    </div>
                </div>
                <p className="text-xs text-gray-400 mt-1">{t('difficultyLabel')}: {task.difficulty}</p>
                 {(task.notes || (task.subtasks && task.subtasks.length > 0)) && (
                    <button onClick={() => setIsExpanded(!isExpanded)} className="text-cyan-400 text-xs mt-2 flex items-center gap-1">
                        <span>{t('details')}</span>
                        <ChevronDownIcon className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                 )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2 items-center">
                 <div className="flex gap-2">
                    {task.type === 'Habit' ? renderHabitActions() : renderDefaultActions()}
                 </div>
                 <button onClick={() => onTaskAction(task.id, 'delete')} className="text-gray-500 hover:text-red-500 p-1 transition-colors">
                    <TrashIcon className="w-4 h-4" />
                </button>
            </div>
        </div>

      {isExpanded && (
        <div className="px-3 pb-3 border-t border-gray-700/50 mt-2 pt-2 relative z-10">
           <div className="space-y-2">
              {task.notes && (
                  <div className="flex items-start gap-2">
                        <input 
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => !task.completed && onTaskAction(task.id, 'complete')}
                            disabled={task.completed}
                            className="mt-1 form-checkbox h-4 w-4 bg-gray-800 border-gray-600 text-cyan-400 focus:ring-cyan-500 flex-shrink-0"
                        />
                        <span className={`text-sm break-words ${task.completed ? 'line-through text-gray-500' : 'text-gray-300'}`}>
                            {task.notes}
                        </span>
                  </div>
              )}
              {task.subtasks && task.subtasks.map(subtask => (
                    <div key={subtask.id} className="flex items-start gap-2">
                        <input 
                            type="checkbox"
                            checked={subtask.completed}
                            onChange={() => onTaskAction(task.id, 'toggleSubtask', subtask.id)}
                            className="mt-1 form-checkbox h-4 w-4 bg-gray-800 border-gray-600 text-cyan-400 focus:ring-cyan-500 flex-shrink-0"
                        />
                        <span className={`text-sm break-words ${subtask.completed ? 'line-through text-gray-500' : 'text-gray-300'}`}>{subtask.text}</span>
                    </div>
                ))}
            </div>
        </div>
      )}
    </div>
  );
};
