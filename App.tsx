
import React, { useState, useEffect, useRef } from 'react';
import { GameState, GamePhase, PreparationStep, MatchaOption, CupOption, MilkOption, ToppingOption } from './types';
import { MATCHA_OPTIONS, CUP_OPTIONS, MILK_OPTIONS, TOPPING_OPTIONS, BACKGROUND_PATTERNS } from './constants';
import { generateTeaReview, generateDrinkImage } from './services/geminiService';
import { WhiskingGame } from './components/WhiskingGame';
import { Button } from './components/Button';
import { audioService } from './services/audioService';
import { Droplets, Utensils, Sparkles, RefreshCcw, Candy, Camera, Heart } from 'lucide-react';

const INITIAL_STATE: GameState = {
  phase: GamePhase.START,
  prepStep: PreparationStep.SCOOP,
  selectedMatcha: null,
  selectedCup: null,
  selectedMilk: null,
  selectedTopping: null,
  whiskScore: 0,
  waterLevel: 0,
  milkLevel: 0,
  reviewText: null,
  generatedImageUrl: null,
  isResultLoading: false,
};

const App: React.FC = () => {
  const [state, setState] = useState<GameState>(INITIAL_STATE);
  const pourIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const updateState = (updates: Partial<GameState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const startPouring = (type: 'water' | 'milk') => {
    if (pourIntervalRef.current) return;
    if (type === 'water' && state.waterLevel >= 100) return;
    if (type === 'milk' && state.milkLevel >= 100) return;

    audioService.playPourSound();
    pourIntervalRef.current = setInterval(() => {
      setState(prev => {
        const currentLevel = type === 'water' ? prev.waterLevel : prev.milkLevel;
        if (currentLevel >= 100) return prev;
        const newLevel = Math.min(currentLevel + 2, 100);
        return {
          ...prev,
          [type === 'water' ? 'waterLevel' : 'milkLevel']: newLevel
        };
      });
    }, 50);
  };

  const stopPouring = () => {
    if (pourIntervalRef.current) {
      clearInterval(pourIntervalRef.current);
      pourIntervalRef.current = null;
      audioService.stopPourSound();
    }
  };

  useEffect(() => {
    if (state.phase === GamePhase.PREPARATION && state.prepStep === PreparationStep.POUR_WATER && state.waterLevel >= 100) {
      stopPouring();
      setTimeout(() => updateState({ prepStep: PreparationStep.WHISK }), 500);
    }
    if (state.phase === GamePhase.PREPARATION && state.prepStep === PreparationStep.POUR_MILK && state.milkLevel >= 100) {
      stopPouring();
      setTimeout(() => updateState({ prepStep: PreparationStep.ADD_TOPPING }), 500);
    }
  }, [state.waterLevel, state.milkLevel, state.prepStep, state.phase]);

  const finishGame = async (topping: ToppingOption) => {
    updateState({ 
      selectedTopping: topping,
      prepStep: PreparationStep.FINISH, 
      phase: GamePhase.RESULT, 
      isResultLoading: true
    });

    const tempState = { ...state, selectedTopping: topping };
    const [review, imageUrl] = await Promise.all([
      generateTeaReview(tempState),
      generateDrinkImage(tempState)
    ]);

    updateState({ 
      reviewText: review, 
      generatedImageUrl: imageUrl, 
      isResultLoading: false 
    });
  };

  const handleWhiskComplete = (score: number) => {
    updateState({ whiskScore: score });
    setTimeout(() => {
      if (state.selectedMilk?.type === 'none') {
        updateState({ prepStep: PreparationStep.ADD_TOPPING });
      } else {
        updateState({ prepStep: PreparationStep.POUR_MILK });
      }
    }, 1000);
  };

  const renderBackground = () => (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 opacity-20">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="absolute animate-float" style={{top: `${Math.random()*100}%`, left: `${Math.random()*100}%`, animationDuration: `${10+Math.random()*10}s` }} dangerouslySetInnerHTML={{ __html: BACKGROUND_PATTERNS.sakura }} />
      ))}
    </div>
  );

  const renderResultScreen = () => {
    if (state.isResultLoading) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-matcha-50 animate-fadeIn z-50">
           <div className="w-24 h-24 border-8 border-matcha-300 border-t-matcha-700 rounded-full animate-spin mb-8" />
           <h2 className="text-3xl font-bold text-matcha-900 animate-pulse">Capturing the perfection...</h2>
           <p className="text-matcha-600 mt-2 italic text-lg">Preparing the aesthetic presentation</p>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-matcha-100 p-6 relative z-10 animate-fadeIn overflow-y-auto py-12">
         <div className="bg-white p-8 md:p-12 rounded-[3rem] shadow-2xl max-w-4xl w-full text-center border-8 border-white">
            <h2 className="text-4xl font-bold text-matcha-900 mb-8 flex items-center justify-center gap-3">
              <Sparkles className="text-yellow-500" /> Your Masterpiece <Sparkles className="text-yellow-500" />
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12 items-center">
                {/* AI Generated Image (The "Perfect" One) */}
                <div className="relative group">
                    <div className="absolute inset-0 bg-matcha-200 blur-2xl opacity-30 -z-10 rounded-full group-hover:scale-110 transition-transform" />
                    <div className="bg-stone-50 p-4 rounded-2xl shadow-lg border-2 border-stone-200 transform hover:rotate-1 transition-transform">
                        {state.generatedImageUrl ? (
                            <img 
                                src={state.generatedImageUrl} 
                                alt="Final Matcha" 
                                className="w-full h-auto rounded-lg shadow-inner" 
                            />
                        ) : (
                            <div className="w-full h-80 bg-stone-100 flex items-center justify-center rounded-lg">
                                <Camera className="text-stone-300" size={64} />
                            </div>
                        )}
                        <div className="mt-4 flex justify-between items-center text-stone-400 font-medium px-2">
                            <span>{new Date().toLocaleDateString()}</span>
                            <span className="flex items-center gap-1"><Heart size={16} className="text-red-400 fill-current" /> Homemade</span>
                        </div>
                    </div>
                </div>

                {/* Info & Review */}
                <div className="text-left flex flex-col gap-6">
                    <div className="bg-matcha-50 p-6 rounded-3xl border-2 border-matcha-100 shadow-sm">
                        <h3 className="text-xl font-bold text-matcha-800 mb-4 border-b-2 border-matcha-200 pb-2">Tea Master's Journal</h3>
                        <p className="text-stone-700 italic text-lg leading-relaxed mb-6">"{state.reviewText}"</p>
                        
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-stone-500">Matcha Blend:</span>
                                <span className="font-bold text-matcha-700">{state.selectedMatcha?.name}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-stone-500">Base Liquid:</span>
                                <span className="font-bold text-matcha-700">{state.selectedMilk?.name}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-stone-500">Whisking Score:</span>
                                <span className="font-bold text-yellow-600">{state.whiskScore}/100</span>
                            </div>
                        </div>
                    </div>
                    
                    <Button onClick={() => setState(INITIAL_STATE)} className="w-full flex items-center justify-center gap-2">
                        <RefreshCcw size={20} /> Brew New Inspiration
                    </Button>
                </div>
            </div>
         </div>
      </div>
    );
  };

  const renderPreparationScreen = () => {
    const currentCup = state.selectedCup;
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-stone-100 p-6 relative z-10">
        <div className="relative w-full max-w-2xl h-[600px] bg-white rounded-[3rem] shadow-2xl border-8 border-white overflow-hidden flex flex-col items-center justify-center">
            
            {/* Steps Progress */}
            <div className="absolute top-8 flex gap-2">
                {[PreparationStep.SCOOP, PreparationStep.POUR_WATER, PreparationStep.WHISK, PreparationStep.POUR_MILK, PreparationStep.ADD_TOPPING].map((s) => (
                    <div key={s} className={`w-3 h-3 rounded-full ${state.prepStep === s ? 'bg-matcha-500 scale-125' : 'bg-stone-200'}`} />
                ))}
            </div>

            {/* Preparation visuals for Pouring and Whisking steps */}
            {(state.prepStep === PreparationStep.POUR_WATER || state.prepStep === PreparationStep.POUR_MILK) && (
                <div className="text-center w-full px-12">
                    <h3 className="text-2xl font-bold text-stone-700 mb-12">
                      {state.prepStep === PreparationStep.POUR_WATER ? 'Add Hot Water' : `Adding ${state.selectedMilk?.name}`}
                    </h3>
                    
                    <div className="relative w-64 h-64 mx-auto mb-12 group">
                        {/* THE CUP with SVG CLIPPING for perfect fit */}
                        <div className="absolute inset-0 z-10">
                            <img src={currentCup?.imagePath} alt="Cup" className="w-full h-full object-contain drop-shadow-lg" />
                        </div>
                        
                        <svg className="absolute inset-0 w-full h-full z-20" viewBox="0 0 200 200">
                            <defs>
                                <clipPath id="liquidClip">
                                    <path d={currentCup?.liquidPath} />
                                </clipPath>
                            </defs>
                            
                            {/* Water layer */}
                            <rect 
                                x="0" y={200 - (state.waterLevel * 2)} 
                                width="200" height="200" 
                                fill="#E0F2FE" 
                                fillOpacity="0.8"
                                clipPath="url(#liquidClip)"
                                className="transition-all duration-100"
                            />
                            
                            {/* Milk layer */}
                            <rect 
                                x="0" y={200 - ((state.waterLevel + (state.milkLevel * 0.6)) * 2)} 
                                width="200" height="200" 
                                fill={state.selectedMilk?.color || '#fff'} 
                                fillOpacity="0.9"
                                clipPath="url(#liquidClip)"
                                className="transition-all duration-100"
                            />
                            
                            {/* Powder particles at bottom during water pour */}
                            {state.prepStep === PreparationStep.POUR_WATER && (
                                <circle cx="100" cy="150" r="20" fill={state.selectedMatcha?.color} filter="blur(8px)" opacity="0.6" />
                            )}
                        </svg>

                        {/* Interactive Button */}
                        <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-full">
                           <Button 
                              onMouseDown={() => startPouring(state.prepStep === PreparationStep.POUR_WATER ? 'water' : 'milk')}
                              onMouseUp={stopPouring}
                              onMouseLeave={stopPouring}
                              className="w-full select-none"
                           >Hold to Pour</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Other Steps Rendered Here */}
            {state.prepStep === PreparationStep.SCOOP && (
                <div className="text-center animate-fadeIn" onClick={() => updateState({ prepStep: PreparationStep.POUR_WATER })}>
                    <h3 className="text-2xl font-bold text-stone-700 mb-8">Measure the Matcha</h3>
                    <div className="cursor-pointer group relative">
                        <div className="w-48 h-48 bg-matcha-50 rounded-full mx-auto mb-4 border-4 border-matcha-100 flex items-center justify-center">
                           <Utensils size={48} className="text-matcha-700 transform rotate-45 group-hover:scale-125 transition-transform" />
                        </div>
                        <p className="mt-4 text-stone-500">Tap to Scoop</p>
                    </div>
                </div>
            )}

            {state.prepStep === PreparationStep.WHISK && (
                <WhiskingGame onComplete={handleWhiskComplete} color={state.selectedMatcha?.color || '#4ADE80'} />
            )}

            {state.prepStep === PreparationStep.ADD_TOPPING && (
                <div className="text-center px-8 w-full animate-fadeIn">
                    <h3 className="text-2xl font-bold text-stone-700 mb-10 flex items-center justify-center gap-2">
                        <Candy className="text-kawaii-pink" /> Final Garnishes
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mb-8">
                        {TOPPING_OPTIONS.map((t) => (
                            <button key={t.id} onClick={() => finishGame(t)} className="p-4 bg-stone-50 border-2 border-stone-200 rounded-3xl hover:border-matcha-500 transition-all transform hover:-translate-y-1">
                                <div className="w-12 h-12 rounded-full mx-auto mb-3 shadow-inner" style={{backgroundColor: t.color, border: t.id === 'none' ? '2px dashed #ccc' : 'none'}} />
                                <span className="font-bold text-stone-600 block">{t.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

        </div>
      </div>
    );
  };

  return (
    <div className="font-sans text-stone-800 relative bg-matcha-50 overflow-hidden min-h-screen">
      {renderBackground()}
      {state.phase === GamePhase.START && (
        <div className="flex flex-col items-center justify-center min-h-screen bg-matcha-100 text-center p-6 relative z-10">
          <div className="mb-8 p-6 bg-white rounded-full shadow-2xl animate-bounce"><Sparkles size={64} className="text-matcha-500" /></div>
          <h1 className="text-5xl md:text-7xl font-bold text-matcha-900 mb-4 tracking-tight">Matcha Maker</h1>
          <p className="text-xl text-matcha-700 mb-12 max-w-md">The perfect aesthetic tea simulator.</p>
          <Button onClick={() => updateState({ phase: GamePhase.SELECTION })} className="text-xl px-12 py-4">Start Brewing</Button>
        </div>
      )}
      {state.phase === GamePhase.SELECTION && (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 relative z-10">
          <h2 className="text-4xl font-bold text-stone-700 mb-12">Step {(state.selectedMatcha ? (state.selectedCup ? 3 : 2) : 1)} Selection</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
            {(!state.selectedMatcha ? MATCHA_OPTIONS : (!state.selectedCup ? CUP_OPTIONS : MILK_OPTIONS)).map(opt => (
              <button key={opt.id} onClick={() => {
                if (!state.selectedMatcha) updateState({ selectedMatcha: opt as MatchaOption });
                else if (!state.selectedCup) updateState({ selectedCup: opt as CupOption });
                else {
                  updateState({ selectedMilk: opt as MilkOption, phase: GamePhase.PREPARATION, prepStep: PreparationStep.SCOOP });
                }
              }} className="p-8 bg-white/80 rounded-[2rem] shadow-lg border-4 border-transparent hover:border-matcha-500 transition-all transform hover:-translate-y-2 flex flex-col items-center gap-4">
                 {'color' in opt && <div className="w-24 h-24 rounded-full shadow-inner" style={{backgroundColor: opt.color}} />}
                 {'imagePath' in opt && <img src={opt.imagePath} className="w-32 h-32 object-contain" />}
                 <h3 className="text-xl font-bold text-stone-800">{opt.name}</h3>
                 <p className="text-stone-500 text-sm">{('description' in opt ? opt.description : '')}</p>
              </button>
            ))}
          </div>
        </div>
      )}
      {state.phase === GamePhase.PREPARATION && renderPreparationScreen()}
      {state.phase === GamePhase.RESULT && renderResultScreen()}
    </div>
  );
};

export default App;
