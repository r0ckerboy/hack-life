
import React, { useState, useEffect } from 'react';
import { Task, TaskType, Difficulty, HabitType, ActiveView, Subtask } from '../types';
import { useLocalization } from '../localization/LocalizationContext';
import { v4 as uuidv4 } from 'uuid';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  activeView: ActiveView;
}

const viewToTaskTypeMap = {
    [ActiveView.Contracts]: TaskType.ToDo,
    [ActiveView.Dailies]: TaskType.Daily,
    [ActiveView.Habits]: TaskType.Habit,
    [ActiveView.Upgrades]: TaskType.ToDo,
    [ActiveView.Market]: TaskType.ToDo,
}

export const AddTaskModal: React.FC<AddTaskModalProps> = ({ isOpen, onClose, onAddTask, activeView }) => {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [taskType, setTaskType] = useState<TaskType>(viewToTaskTypeMap[activeView]);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.Easy);
  const [habitType, setHabitType] = useState<HabitType>(HabitType.Positive);
  const { t } = useLocalization();

  useEffect(() => {
    setTaskType(viewToTaskTypeMap[activeView]);
  }, [activeView]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Logic to split notes by newline into subtasks
    const lines = notes.split('\n').filter(line => line.trim() !== '');
    let finalNotes = '';
    let finalSubtasks: Subtask[] = [];

    if (lines.length > 0) {
        // If there are lines, treat them ALL as subtasks
        finalSubtasks = lines.map(line => ({
            id: uuidv4(),
            text: line.trim(),
            completed: false
        }));
    }

    const newTask: Omit<Task, 'id' | 'completed'> = {
      title,
      notes: finalNotes,
      subtasks: finalSubtasks,
      type: taskType,
      difficulty,
      value: 0,
    };

    if (taskType === TaskType.Habit) {
      newTask.habitType = habitType;
    }
    
    onAddTask(newTask);
    onClose();
    setTitle('');
    setNotes('');
    setDifficulty(Difficulty.Easy); // Reset to "Later" (Easy)
  };

  const renderTaskTypeSpecificFields = () => {
    if (taskType === TaskType.Habit) {
      return (
        <div>
          <label className="block text-sm font-bold mb-1 text-gray-400">{t('habitType')}</label>
          <select value={habitType} onChange={(e) => setHabitType(e.target.value as HabitType)} className="w-full p-2 bg-gray-800 border border-gray-600 text-white">
            <option value={HabitType.Positive}>{t('habitPositive')}</option>
            <option value={HabitType.Negative}>{t('habitNegative')}</option>
            <option value={HabitType.Dual}>{t('habitDual')}</option>
          </select>
        </div>
      );
    }
    return null;
  };

  // Helper to get button style based on selected difficulty (mapped to importance)
  const getImportanceButtonStyle = (targetDifficulty: Difficulty) => {
      const isSelected = difficulty === targetDifficulty;
      let baseStyle = "p-2 border text-sm transition-colors font-bold uppercase tracking-wider ";
      
      if (isSelected) {
          if (targetDifficulty === Difficulty.Hard) return baseStyle + "bg-red-500 text-black border-red-500"; // Urgent
          if (targetDifficulty === Difficulty.Medium) return baseStyle + "bg-yellow-500 text-black border-yellow-500"; // Not Urgent
          return baseStyle + "bg-cyan-500 text-black border-cyan-500"; // Later (Easy)
      }
      return baseStyle + "bg-gray-800 border-gray-600 hover:bg-gray-700 text-gray-400";
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-900 border border-fuchsia-500/50 p-6 w-full max-w-lg" onClick={e => e.stopPropagation()}>
        <h2 className="text-2xl font-cyber-header text-fuchsia-400 cyber-glow-fuchsia mb-4">{t('newDirective')}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-bold mb-1 text-gray-400">{t('title')}</label>
            <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2 bg-gray-800 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500" required />
          </div>
          
          {taskType === TaskType.ToDo && (
            <div>
                <label htmlFor="notes" className="block text-sm font-bold mb-1 text-gray-400">{t('subtasksLabel')}</label>
                <textarea 
                    id="notes" 
                    value={notes} 
                    onChange={(e) => setNotes(e.target.value)} 
                    className="w-full p-2 bg-gray-800 border border-gray-600 text-white h-24 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
                    placeholder={t('subtasksPlaceholder')}
                ></textarea>
            </div>
          )}

          {taskType === TaskType.ToDo && (
             <div>
                <label className="block text-sm font-bold mb-1 text-gray-400">{t('importance')}</label>
                <div className="grid grid-cols-3 gap-2">
                    <button 
                        type="button" 
                        onClick={() => setDifficulty(Difficulty.Hard)} 
                        className={getImportanceButtonStyle(Difficulty.Hard)}
                    >
                        {t('urgency_urgent')}
                    </button>
                    <button 
                        type="button" 
                        onClick={() => setDifficulty(Difficulty.Medium)} 
                        className={getImportanceButtonStyle(Difficulty.Medium)}
                    >
                        {t('urgency_not_urgent')}
                    </button>
                    <button 
                        type="button" 
                        onClick={() => setDifficulty(Difficulty.Easy)} 
                        className={getImportanceButtonStyle(Difficulty.Easy)}
                    >
                        {t('urgency_later')}
                    </button>
                </div>
            </div>
          )}

          {renderTaskTypeSpecificFields()}
          
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onClose} className="py-2 px-4 border border-gray-600 text-gray-300 hover:bg-gray-700">{t('cancel')}</button>
            <button type="submit" className="py-2 px-4 bg-fuchsia-600 text-white hover:bg-fuchsia-500">{t('addDirective')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};
