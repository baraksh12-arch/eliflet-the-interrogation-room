import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Upload, Trash2, Clock } from 'lucide-react';
import { gameSessionApi } from '@/api/gameSession';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import moment from 'moment';

export default function SaveLoadModal({ isOpen, onClose, currentGameState, onLoadGame }) {
  const [activeTab, setActiveTab] = useState('save');
  const [saveName, setSaveName] = useState('');
  const [feedback, setFeedback] = useState(null);
  const queryClient = useQueryClient();

  const { data: savedGames = [] } = useQuery({
    queryKey: ['savedGames'],
    queryFn: async () => {
      const games = await gameSessionApi.list('-updated_date', 50);
      return games;
    },
    enabled: isOpen
  });

  const saveMutation = useMutation({
    mutationFn: async (name) => {
      return await gameSessionApi.create({
        ...currentGameState,
        name: name || `שלב ${currentGameState.stage}`,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedGames'] });
      setFeedback({ type: 'success', message: 'נשמר בהצלחה!' });
      setTimeout(() => setFeedback(null), 2000);
      setSaveName('');
    },
    onError: () => {
      setFeedback({ type: 'error', message: 'שגיאה בשמירה' });
      setTimeout(() => setFeedback(null), 2000);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await gameSessionApi.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedGames'] });
      setFeedback({ type: 'success', message: 'נמחק בהצלחה!' });
      setTimeout(() => setFeedback(null), 2000);
    }
  });

  const handleSave = () => {
    if (currentGameState.stage) {
      saveMutation.mutate(saveName || `שלב ${currentGameState.stage}`);
    }
  };

  const handleLoad = (savedGame) => {
    // Handle both direct game object and wrapped response
    const game = savedGame.data || savedGame;
    
    onLoadGame({
      stage: game.current_stage || game.stage,
      fearLevel: game.fear_level || game.fearLevel,
      evidence: game.evidence_collected || game.evidence || [],
      mechanicsUnlocked: game.mechanics_unlocked || game.mechanicsUnlocked || [],
      charactersmet: game.characters_met || game.charactersmet || [],
      charactersIntroduced: game.charactersIntroduced || {},
      relationships: game.relationships || {
        'אליפלט': { trust: 50, hostility: 30, fear: 60 },
        'אוריאל': { trust: 40, hostility: 20, fear: 30 },
        'טופ לאוקי': { trust: 30, hostility: 50, fear: 20 },
        'עמי הד': { trust: 35, hostility: 40, fear: 25 },
        'ביב': { trust: 20, hostility: 60, fear: 10 }
      }
    });
    setFeedback({ type: 'success', message: 'נטען בהצלחה!' });
    setTimeout(() => {
      setFeedback(null);
      onClose();
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-gradient-to-b from-amber-950/90 to-black border border-amber-600/40 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden"
          onClick={e => e.stopPropagation()}
          dir="rtl"
        >
          <div className="p-4 border-b border-amber-600/30 flex justify-between items-center">
            <h2 className="text-xl font-bold text-amber-400">שמירה וטעינה</h2>
            <button onClick={onClose} className="text-amber-500 hover:text-amber-300">
              <X size={20} />
            </button>
          </div>

          {/* Feedback */}
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 m-4 rounded border ${
                feedback.type === 'success'
                  ? 'bg-green-900/20 border-green-600/30 text-green-400'
                  : 'bg-red-900/20 border-red-600/30 text-red-400'
              }`}
            >
              {feedback.message}
            </motion.div>
          )}

          {/* Tabs */}
          <div className="flex border-b border-amber-600/30">
            <button
              onClick={() => setActiveTab('save')}
              className={`flex-1 p-3 flex items-center justify-center gap-2 ${
                activeTab === 'save'
                  ? 'bg-amber-900/30 text-amber-400 border-b-2 border-amber-400'
                  : 'text-amber-500/60 hover:text-amber-400'
              }`}
            >
              <Save size={18} />
              שמור משחק
            </button>
            <button
              onClick={() => setActiveTab('load')}
              className={`flex-1 p-3 flex items-center justify-center gap-2 ${
                activeTab === 'load'
                  ? 'bg-amber-900/30 text-amber-400 border-b-2 border-amber-400'
                  : 'text-amber-500/60 hover:text-amber-400'
              }`}
            >
              <Upload size={18} />
              טען משחק
            </button>
          </div>

          <div className="p-4 overflow-y-auto max-h-[50vh]">
            {activeTab === 'save' && (
              <div>
                <div className="mb-4 p-4 bg-amber-900/20 border border-amber-600/20 rounded">
                  <div className="text-amber-300 text-sm mb-2">מצב נוכחי:</div>
                  <div className="text-amber-100/70 text-xs space-y-1">
                    <div>שלב: {currentGameState.stage}</div>
                    <div>פחד: {currentGameState.fearLevel}</div>
                    <div>ראיות: {currentGameState.evidence?.length || 0}</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={handleSave}
                    disabled={saveMutation.isPending}
                    className="w-full bg-amber-600/80 text-black p-3 rounded hover:bg-amber-500 transition-colors disabled:opacity-50 font-bold"
                  >
                    {saveMutation.isPending ? 'שומר...' : 'שמור עכשיו'}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'load' && (
              <div className="space-y-3">
                {savedGames.length === 0 ? (
                  <div className="text-center text-amber-500/50 py-8">
                    אין משחקים שמורים
                  </div>
                ) : (
                  savedGames.map((gameItem) => {
                    // Handle both direct game object and wrapped response
                    const game = gameItem.data || gameItem;
                    return (
                      <motion.div
                        key={game.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-amber-900/20 border border-amber-600/30 rounded p-3 hover:bg-amber-900/30 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <div className="text-amber-300 font-bold">שלב {game.current_stage || game.stage}</div>
                            <div className="text-amber-500/60 text-xs flex items-center gap-1 mt-1">
                              <Clock size={12} />
                              {moment(game.updated_date || game.updatedDate).format('DD/MM/YYYY HH:mm')}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleLoad(game)}
                              className="bg-green-900/50 text-green-400 px-3 py-1 rounded text-sm hover:bg-green-900/70"
                            >
                              טען
                            </button>
                            <button
                              onClick={() => deleteMutation.mutate(game.id)}
                              disabled={deleteMutation.isPending}
                              className="bg-red-900/50 text-red-400 px-2 py-1 rounded text-sm hover:bg-red-900/70"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        <div className="text-amber-100/50 text-xs space-y-1">
                          <div>פחד: {game.fear_level || game.fearLevel}</div>
                          <div>ראיות: {(game.evidence_collected || game.evidence || []).length}</div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}