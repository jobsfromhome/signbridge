import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Bot, Send, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ASL_BY_LETTER } from '../data/aslAlphabet';
import { MasteryStatus } from '../hooks/useLearningProgress';
import { generateTutorReply, TutorAction, TutorReply } from '../utils/signTutorEngine';
import { SignThumbnailCanvas } from './SignThumbnailCanvas';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  reply?: TutorReply;
}

interface SignTutorBotProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
  currentLetter: string;
  mirroredHand: boolean;
  getLetterStatus: (letter: string) => MasteryStatus;
  stats: {
    total: number;
    masteredCount: number;
    practicedCount: number;
    notStartedCount: number;
    completionPercent: number;
  };
  onSelectLetter: (letter: string) => void;
  onCompareLetters: (primary: string, secondary: string) => void;
  onPracticeWord: (word: string) => void;
  onJumpToQuiz: () => void;
  onToggleMirror: () => void;
  externalPromptRequest?: { id: number; query: string } | null;
}

const STARTER_PROMPTS = [
  'Difference between A and S',
  'How do I tell M and N apart?',
  'Tips for J and Z motion',
  'Spell HELLO',
  'What should I practice next?',
];

export const SignTutorBot: React.FC<SignTutorBotProps> = ({
  isOpen,
  onClose,
  onOpen,
  currentLetter,
  mirroredHand,
  getLetterStatus,
  stats,
  onSelectLetter,
  onCompareLetters,
  onPracticeWord,
  onJumpToQuiz,
  onToggleMirror,
  externalPromptRequest,
}) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi! I'm your SignBridge Tutor. Ask me about any letter from A to Z, confusing pairs like M vs N, fingerspelling any word, or what to practice next.`,
      reply: {
        text: '',
        lettersToPreview: [ASL_BY_LETTER[currentLetter] ?? ASL_BY_LETTER['A']],
        actions: [
          {
            type: 'compare-letters',
            label: 'Compare A vs S',
            letter: 'A',
            compareWith: 'S',
          },
        ],
      },
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const lastHandledPromptId = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (
      externalPromptRequest &&
      externalPromptRequest.id !== lastHandledPromptId.current
    ) {
      lastHandledPromptId.current = externalPromptRequest.id;
      const trimmed = externalPromptRequest.query.trim();
      if (!trimmed) return;
      const reply = generateTutorReply(trimmed, {
        currentLetter,
        mirroredHand,
        getLetterStatus,
        stats,
      });
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text: trimmed },
        { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply.text, reply },
      ]);
    }
  }, [externalPromptRequest, currentLetter, mirroredHand, getLetterStatus, stats]);

  const handleSend = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const reply = generateTutorReply(trimmed, {
      currentLetter,
      mirroredHand,
      getLetterStatus,
      stats,
    });

    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: reply.text,
      reply,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleAction = (action: TutorAction) => {
    if (action.type === 'open-letter' && action.letter) {
      onSelectLetter(action.letter);
    } else if (action.type === 'compare-letters' && action.letter && action.compareWith) {
      onCompareLetters(action.letter, action.compareWith);
    } else if (action.type === 'spell-word' && action.word) {
      onPracticeWord(action.word);
    } else if (action.type === 'start-quiz') {
      onJumpToQuiz();
    } else if (action.type === 'toggle-mirror') {
      onToggleMirror();
    }
  };

  return (
    <>
      {/* Floating Launcher Button (only shown when drawer is closed) */}
      {!isOpen && (
        <button
          type="button"
          onClick={onOpen}
          aria-label="Open SignBridge Tutor Assistant"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-slate-950 text-white shadow-lg border border-slate-700/80 hover:bg-[#1D4ED8] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
        >
          <Bot className="w-4 h-4 text-[#38BDF8]" />
          <span className="text-xs font-semibold whitespace-nowrap">Ask Sign Tutor</span>
        </button>
      )}

      {/* Slide-Over Tutor Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            aria-label="SignBridge Tutor Chatbot"
            className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[420px] h-[580px] max-h-[82vh] z-50 flex flex-col bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-slate-950 text-white px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-[#38BDF8]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-display font-semibold truncate">SignBridge Tutor</p>
                  <p className="text-[11px] text-slate-400 truncate">
                    Instant A–Z handshape & practice help
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close SignBridge Tutor"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8FAFC]">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  } space-y-2`}
                >
                  <div
                    className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-white border border-slate-200 text-slate-800 shadow-2xs'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Interactive Visual Hand Previews inside Bot Replies */}
                  {msg.reply?.lettersToPreview && msg.reply.lettersToPreview.length > 0 && (
                    <div className="flex flex-wrap gap-2 max-w-[92%]">
                      {msg.reply.lettersToPreview.map((sign) => (
                        <button
                          key={sign.letter}
                          type="button"
                          onClick={() => onSelectLetter(sign.letter)}
                          className="group w-24 bg-white border border-slate-200 rounded-lg overflow-hidden hover:border-[#1D4ED8] transition-colors text-left"
                        >
                          <div className="aspect-square bg-[#0B1220]">
                            <SignThumbnailCanvas
                              pose={sign.pose}
                              letter={sign.letter}
                              mirrored={mirroredHand}
                            />
                          </div>
                          <div className="px-2 py-1 flex items-center justify-between text-xs border-t border-slate-100">
                            <span className="font-display font-bold text-slate-900">
                              Letter {sign.letter}
                            </span>
                            <ArrowUpRight className="w-3 h-3 text-slate-400 group-hover:text-[#1D4ED8]" />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Quick Action Buttons */}
                  {msg.reply?.actions && msg.reply.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 max-w-[92%]">
                      {msg.reply.actions.map((action, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleAction(action)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-900 text-white hover:bg-[#1D4ED8] transition-colors"
                        >
                          <span>{action.label}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div ref={scrollEndRef} />
            </div>

            {/* Suggested Quick Prompts */}
            <div className="border-t border-slate-200 bg-white px-3 pt-2.5 pb-1.5 flex items-center gap-1.5 overflow-x-auto">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#1D4ED8]/40 hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(input);
              }}
              className="border-t border-slate-100 bg-white p-3 flex items-center gap-2"
            >
              <label htmlFor="tutor-chat-input" className="sr-only">
                Ask SignBridge Tutor a question
              </label>
              <input
                id="tutor-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about any letter, e.g. 'M vs N'..."
                className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="p-2.5 rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-40 transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};
