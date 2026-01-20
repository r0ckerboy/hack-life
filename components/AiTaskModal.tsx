import React, { useState, useEffect, useRef } from 'react';
import { Task, TaskType, Difficulty } from '../types';
import { useLocalization } from '../localization/LocalizationContext';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { BrainIcon } from './Icons';
import { GoogleGenAI, Type } from '@google/genai';
import { v4 as uuidv4 } from 'uuid';

interface AiTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
}

export const AiTaskModal: React.FC<AiTaskModalProps> = ({ isOpen, onClose, onAddTask }) => {
  const { t, language } = useLocalization();
  const [status, setStatus] = useState<'idle' | 'listening' | 'processing' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  
  const { 
    isListening, 
    transcript, 
    interimTranscript,
    startListening, 
    stopListening, 
    isSupported, 
    error: micError 
  } = useSpeechRecognition(language);

  const prevIsListening = useRef(isListening);

  useEffect(() => {
    if (micError) {
        setStatus('error');
        if (micError === 'not-allowed') {
            setErrorMsg(t('micError'));
        } else if (micError === 'network') {
             setErrorMsg(t('networkError'));
        } else {
            setErrorMsg(`${t('aiError')} (${micError})`);
        }
    }
  }, [micError, t]);

  useEffect(() => {
    if (isListening) {
        setStatus('listening');
    } else if (prevIsListening.current === true && !isListening) {
        // Recognition stopped naturally or manually
        if (transcript.trim() || interimTranscript.trim()) {
            setStatus('processing');
            processVoiceCommand(transcript + (interimTranscript ? ' ' + interimTranscript : ''));
        } else if (status !== 'error') {
            setStatus('idle');
        }
    }
    prevIsListening.current = isListening;
  }, [isListening, transcript, interimTranscript, status]);

  if (!isOpen) return null;
  
  const resetState = () => {
      setStatus('idle');
      setErrorMsg('');
  };

  const handleClose = () => {
    if (isListening) stopListening();
    resetState();
    onClose();
  };
  
  const processVoiceCommand = async (command: string) => {
    if (!command.trim()) {
        setStatus('error');
        setErrorMsg(t('aiError'));
        return;
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING, description: 'The main title of the task.' },
            subtasks: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: 'List of specific actionable steps or checklist items. CRITICAL: If the user lists multiple items (e.g. "apples, bananas, milk"), they MUST be separate strings in this array.' 
            },
            notes: { type: Type.STRING, description: 'General context only. Do NOT put checklist items here.' },
            difficulty: {
                type: Type.STRING,
                enum: Object.values(Difficulty),
                description: 'The difficulty of the task.'
            },
        },
        required: ['title', 'difficulty'],
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Parse this voice directive: "${command}". 
            Extract: 
            1. Title (concise).
            2. Subtasks: Identify if the user lists multiple items (e.g. "buy A, B and C" or "clean X then Y"). Split them into separate strings.
            3. Notes: General context.
            4. Difficulty (one of: Trivial, Easy, Medium, Hard).
            App Language context: ${language === 'ru' ? 'Russian' : 'English'}.`,
            config: {
                responseMimeType: "application/json",
                responseSchema,
            }
        });

        const jsonStr = response.text.trim();
        const parsedTask = JSON.parse(jsonStr) as { title: string; notes?: string; subtasks?: string[]; difficulty: Difficulty };
        
        // Post-processing: Ensure subtasks are actually split if they contain newlines
        let finalSubtasksStrings = parsedTask.subtasks || [];
        
        // If no subtasks were found but notes has newlines, try to split notes
        if (finalSubtasksStrings.length === 0 && parsedTask.notes && parsedTask.notes.includes('\n')) {
            const potentialSubtasks = parsedTask.notes.split('\n').filter(s => s.trim().length > 0);
            if (potentialSubtasks.length > 1) {
                finalSubtasksStrings = potentialSubtasks;
                parsedTask.notes = ''; // Clear notes as they moved to subtasks
            }
        }

        // Flatten any subtasks that might have contained newlines accidentally
        finalSubtasksStrings = finalSubtasksStrings.flatMap(s => s.split('\n')).map(s => s.trim()).filter(s => s.length > 0);

        const newTask: Omit<Task, 'id' | 'completed'> = {
            title: parsedTask.title,
            notes: parsedTask.notes || '',
            type: TaskType.ToDo,
            difficulty: parsedTask.difficulty || Difficulty.Easy,
            value: 0,
            subtasks: finalSubtasksStrings.map(text => ({
                id: uuidv4(),
                text: text,
                completed: false
            }))
        };

        onAddTask(newTask);
        handleClose();

    } catch (e) {
        console.error("Error processing AI command:", e);
        setStatus('error');
        setErrorMsg(t('aiError'));
    }
  };

  const renderStatus = () => {
      switch(status) {
          case 'listening':
            return <p className="text-center text-cyan-400 animate-pulse font-bold tracking-tighter uppercase">{t('listening')}</p>;
          case 'processing':
            return <p className="text-center text-yellow-400 animate-pulse font-bold tracking-tighter uppercase">{t('processing')}</p>;
          case 'error':
            return <p className="text-center text-red-500 font-bold uppercase">{errorMsg}</p>;
          case 'idle':
          default:
            return <p className="text-center text-gray-500 uppercase text-xs">{t('speakYourTask')}</p>;
      }
  }

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-xl flex items-center justify-center z-50 p-4" onClick={handleClose}>
      <div className="bg-black border-2 border-fuchsia-500/50 p-6 w-full max-w-lg shadow-[0_0_30px_rgba(255,0,255,0.2)]" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-cyber-header text-fuchsia-400 cyber-glow-fuchsia flex items-center gap-2">
                <BrainIcon className="w-8 h-8" />
                {t('aiAssistant')}
            </h2>
            <button onClick={handleClose} className="text-gray-500 hover:text-white text-3xl font-light">&times;</button>
        </div>
        
        <div className="space-y-6">
            <div className="min-h-[8rem] p-4 bg-gray-900/80 border border-gray-700/50 text-gray-200 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500/30"></div>
                <p className="relative z-10 break-words">
                    {transcript}
                    <span className="text-gray-500 italic">{interimTranscript}</span>
                    {status === 'listening' && <span className="inline-block w-2 h-5 bg-cyan-400 animate-pulse ml-1 align-middle"></span>}
                </p>
                {!transcript && !interimTranscript && status === 'idle' && (
                  <p className="text-gray-600 italic text-sm">{t('waitingNeural')}</p>
                )}
            </div>
            
            <div className="min-h-[2rem] flex items-center justify-center">
                {renderStatus()}
            </div>
          
            <div className="flex flex-col gap-3 pt-4">
                <button
                    onClick={isListening ? stopListening : startListening}
                    disabled={!isSupported || status === 'processing'}
                    className={`w-full py-4 px-4 font-bold tracking-widest transition-all duration-300 border-2 ${
                        isListening 
                        ? 'bg-red-900/20 border-red-500 text-red-500 hover:bg-red-500 hover:text-white shadow-[0_0_15px_rgba(239,68,68,0.3)]' 
                        : 'bg-cyan-900/20 border-cyan-500 text-cyan-500 hover:bg-cyan-500 hover:text-white shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                    } disabled:opacity-30 disabled:cursor-not-allowed uppercase`}
                >
                    {isListening ? t('stopListening') : t('startListening')}
                </button>
                
                {!isSupported && <p className="text-red-500 text-[10px] text-center uppercase tracking-tighter">{t('interfaceIncompatible')}</p>}
            </div>
        </div>
      </div>
    </div>
  );
};