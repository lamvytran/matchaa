
import React, { useState, useEffect, useRef } from 'react';
import { GameState, GamePhase, PreparationStep, MatchaOption, CupOption, MilkOption } from './types';
import { MATCHA_OPTIONS, CUP_OPTIONS, MILK_OPTIONS, BACKGROUND_PATTERNS } from './constants';
import { generateTeaReview } from './services/geminiService';
import { WhiskingGame } from './components/WhiskingGame';
import { Button } from './components/Button';
import { ArrowLeft, ArrowRight, Check, Droplets, Utensils, RotateCw, Sparkles, RefreshCcw } from 'lucide-react';

const INITIAL_STATE: GameState = {
  phase: GamePhase.START,
  prepStep: PreparationStep.SCOOP,
  selectedMatcha: null,
  selectedCup: null,
  selectedMilk: null,
  whiskScore: 0,
  waterLevel: 0,
  milkLevel: 0,
  reviewText: null,
  isReviewLoading: false,
};

const App: React.FC = () => {
  const [state, setState] = useState<GameState>(INITIAL_STATE);
  const pourIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const updateState = (updates: Partial<GameState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const handleStart = () => {
    updateState({ phase: GamePhase.SELECTION });
  };

  const handleSelection = (key: 'selectedMatcha' | 'selectedCup' | 'selectedMilk', value: MatchaOption | CupOption | MilkOption) => {
    setState(prev => {
      const next = { ...prev, [key]: value };
      return next;
    });
  };

  const canProceedFromSelection = state.selectedMatcha && state.selectedCup && state.selectedMilk;

  const startPreparation = () => {
    if (canProceedFromSelection) {
      updateState({ phase: GamePhase.PREPARATION, prepStep: PreparationStep.SCOOP });
    }
  };

  // --- Preparation Handlers ---

  const handleScoop = () => {
    updateState({ prepStep: PreparationStep.POUR_WATER });
  };

  const startPouring = (type: 'water' | 'milk') => {
    if (pourIntervalRef.current) return;
    
    // Prevent starting if already full
    if (type === 'water' && state.waterLevel >= 100) return;
    if (type === 'milk' && state.milkLevel >= 100) return;

    pourIntervalRef.current = setInterval(() => {
      setState(prev => {
        const currentLevel = type === 'water' ? prev.waterLevel : prev.milkLevel;
        if (currentLevel >= 100) {
            // Level reached max, waiting for effect to trigger transition
            return prev;
        }
        
        // Increment level (Hold speed)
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
    }
  };

  // Clean up interval on unmount
  useEffect(() => {
      return () => stopPouring();
  }, []);

  // Monitor Water Level for completion
  useEffect(() => {
    if (state.phase === GamePhase.PREPARATION && state.prepStep === PreparationStep.POUR_WATER && state.waterLevel >= 100) {
      stopPouring();
      const timeout = setTimeout(() => {
        updateState({ prepStep: PreparationStep.WHISK });
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [state.phase, state.prepStep, state.waterLevel]);

  const finishGame = (finalWhiskScore: number) => {
    updateState({ 
      prepStep: PreparationStep.FINISH, 
      phase: GamePhase.RESULT, 
      isReviewLoading: true,
      whiskScore: finalWhiskScore 
    });
  };

  // Monitor Milk Level for completion
  useEffect(() => {
    if (state.phase === GamePhase.PREPARATION && state.prepStep === PreparationStep.POUR_MILK && state.milkLevel >= 100) {
      stopPouring();
      const timeout = setTimeout(() => {
         finishGame(state.whiskScore);
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [state.phase, state.prepStep, state.milkLevel, state.whiskScore]);

  const handleWhiskComplete = (score: number) => {
    updateState({ whiskScore: score });
    setTimeout(() => {
      if (state.selectedMilk?.type === 'none') {
        finishGame(score);
      } else {
        updateState({ prepStep: PreparationStep.POUR_MILK });
      }
    }, 1000);
  };

  // Trigger review generation when entering result phase
  useEffect(() => {
    if (state.phase === GamePhase.RESULT && state.isReviewLoading && !state.reviewText) {
      generateTeaReview(state).then(review => {
        updateState({ reviewText: review, isReviewLoading: false });
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, state.isReviewLoading]);

  const handleReset = () => {
    setState(INITIAL_STATE);
  };

  // --- Render Functions ---
  
  const renderBackground = () => (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 opacity-20">
      {/* Decorative Sakura Petals */}
      {[...Array(6)].map((_, i) => (
        <div 
          key={`sakura-${i}`}
          className="absolute animate-float"
          style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${10 + Math.random() * 10}s`,
            transform: `rotate(${Math.random() * 360}deg)`
          }}
          dangerouslySetInnerHTML={{ __html: BACKGROUND_PATTERNS.sakura }}
        />
      ))}
      
      {/* Decorative Bamboo Stalks */}
      <div className="absolute bottom-0 right-10 opacity-30" dangerouslySetInnerHTML={{ __html: BACKGROUND_PATTERNS.bamboo }} />
      <div className="absolute bottom-0 left-10 opacity-30 transform -scale-x-100" dangerouslySetInnerHTML={{ __html: BACKGROUND_PATTERNS.bamboo }} />
    </div>
  );

  const renderStartScreen = () => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-matcha-100 text-center p-6 relative z-10">
      <div className="mb-8 p-6 bg-white rounded-full shadow-2xl animate-bounce">
        <Sparkles size={64} className="text-matcha-500" />
      </div>
      <h1 className="text-5xl md:text-7xl font-bold text-matcha-900 mb-4 tracking-tight">Matcha Maker</h1>
      <p className="text-xl text-matcha-700 mb-12 max-w-md">Relax and whisk your way to the perfect cup of tea.</p>
      <Button onClick={handleStart} className="text-xl px-12 py-4">Start Brewing</Button>
    </div>
  );

  const renderSelectionScreen = () => {
    // Determine which sub-step of selection we are on
    let stepTitle = "Choose your Matcha";
    let options: (MatchaOption | CupOption | MilkOption)[] = MATCHA_OPTIONS;
    let currentSelection: MatchaOption | CupOption | MilkOption | null = state.selectedMatcha;
    let onSelect = (val: MatchaOption | CupOption | MilkOption) => handleSelection('selectedMatcha', val);

    if (state.selectedMatcha && !state.selectedCup) {
      stepTitle = "Choose your Cup";
      options = CUP_OPTIONS;
      currentSelection = state.selectedCup;
      onSelect = (val: any) => handleSelection('selectedCup', val);
    } else if (state.selectedMatcha && state.selectedCup) {
      stepTitle = "Choose your Base";
      options = MILK_OPTIONS;
      currentSelection = state.selectedMilk;
      onSelect = (val: any) => handleSelection('selectedMilk', val);
    }

    // Finished selection view?
    if (state.selectedMatcha && state.selectedCup && state.selectedMilk) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-orange-50 p-6 relative z-10">
                <h2 className="text-4xl font-bold text-stone-700 mb-8">Ready to Brew?</h2>
                <div className="bg-white p-8 rounded-3xl shadow-lg mb-8 w-full max-w-md border-4 border-stone-200">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-matcha-300 flex items-center justify-center text-white font-bold">1</div>
                        <p className="text-lg font-bold text-stone-600">{state.selectedMatcha?.name}</p>
                    </div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-blue-200 flex items-center justify-center text-white font-bold">2</div>
                        <p className="text-lg font-bold text-stone-600">{state.selectedCup?.name}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-yellow-200 flex items-center justify-center text-white font-bold">3</div>
                        <p className="text-lg font-bold text-stone-600">{state.selectedMilk?.name}</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <Button variant="secondary" onClick={() => updateState({ selectedMatcha: null, selectedCup: null, selectedMilk: null })}>Restart</Button>
                    <Button onClick={startPreparation}>Let's Go!</Button>
                </div>
            </div>
        )
    }

    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-cream p-6 relative z-10">
        <h2 className="text-3xl font-bold text-stone-700 mb-12">{stepTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
          {options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => onSelect(opt)}
              className={`p-6 rounded-3xl border-4 transition-all duration-300 flex flex-col items-center gap-4 hover:shadow-xl hover:-translate-y-2
                ${currentSelection?.id === opt.id 
                  ? 'border-matcha-500 bg-white shadow-lg scale-105' 
                  : 'border-transparent bg-white/50 hover:border-matcha-200'}`}
            >
              {'imagePath' in opt ? (
                <img 
                  src={opt.imagePath} 
                  alt={opt.name} 
                  className="w-32 h-32 object-contain drop-shadow-md" 
                />
              ) : (
                <div className="w-32 h-32 rounded-full flex items-center justify-center text-4xl" style={{ backgroundColor: (opt as MatchaOption | MilkOption).color || '#eee' }}>
                   {/* Visual Placeholder */}
                   {'type' in opt && opt.type === 'none' && <Droplets className="text-blue-400" size={40}/>}
                   {'color' in opt && !('type' in opt) && <div className="w-16 h-16 rounded-full bg-white opacity-20" />} 
                </div>
              )}
              <h3 className="text-xl font-bold text-stone-800">{opt.name}</h3>
              {'description' in opt && <p className="text-sm text-stone-500">{opt.description}</p>}
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderPreparationScreen = () => {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-stone-100 p-6 relative z-10">
        <div className="relative w-full max-w-2xl h-[600px] bg-white rounded-[3rem] shadow-2xl border-8 border-white overflow-hidden flex flex-col items-center justify-center">
            
            {/* Steps Progress */}
            <div className="absolute top-8 flex gap-2">
                {[PreparationStep.SCOOP, PreparationStep.POUR_WATER, PreparationStep.WHISK, PreparationStep.POUR_MILK].map((s, i) => {
                     if (s === PreparationStep.POUR_MILK && state.selectedMilk?.type === 'none') return null;
                     
                     const isActive = state.prepStep === s;
                     return (
                        <div key={s} className={`w-3 h-3 rounded-full ${isActive ? 'bg-matcha-500' : 'bg-stone-200'}`} />
                     )
                })}
            </div>

            {/* Step Content */}
            {state.prepStep === PreparationStep.SCOOP && (
                <div className="text-center animate-fadeIn">
                    <h3 className="text-2xl font-bold text-stone-700 mb-8">Add the Matcha</h3>
                    <div className="cursor-pointer group relative" onClick={handleScoop}>
                        <div className="w-48 h-48 bg-stone-200 rounded-full mx-auto mb-4 overflow-hidden border-4 border-stone-300 flex items-center justify-center">
                           <div className="text-stone-300">Bowl</div>
                        </div>
                        <div className="absolute -top-10 -right-10 transition-transform group-hover:rotate-12 group-hover:scale-110">
                            <Utensils size={120} className="text-wood" />
                            <div className="w-16 h-16 bg-matcha-700 rounded-full absolute top-0 left-0 blur-sm opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <p className="mt-4 text-stone-500">Click to Scoop!</p>
                    </div>
                </div>
            )}

            {state.prepStep === PreparationStep.POUR_WATER && (
                <div className="text-center w-full max-w-md">
                     <h3 className="text-2xl font-bold text-stone-700 mb-8">Pour Hot Water</h3>
                     <div className="relative w-48 h-48 mx-auto mb-8">
                         <div className="w-full h-full rounded-full border-4 border-stone-300 overflow-hidden relative bg-stone-50">
                             {/* Measurement Line */}
                             <div className="absolute top-[20%] w-full border-t-2 border-dashed border-stone-400 z-10 opacity-50 flex justify-end px-2">
                                <span className="text-[10px] text-stone-500 -mt-4">MAX</span>
                             </div>

                             {/* Water filling up */}
                             <div 
                                className="absolute bottom-0 left-0 w-full bg-blue-100 transition-all duration-100 ease-linear"
                                style={{ height: `${state.waterLevel}%` }}
                             />
                             {/* Powder at bottom */}
                             <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-24 h-8 bg-matcha-700 rounded-full blur-md" />
                         </div>
                         
                         {state.waterLevel < 100 && (
                             <Button 
                                onMouseDown={() => startPouring('water')}
                                onMouseUp={stopPouring}
                                onMouseLeave={stopPouring}
                                onTouchStart={() => startPouring('water')}
                                onTouchEnd={stopPouring}
                                className="mt-8 select-none touch-none"
                             >Hold to Pour</Button>
                         )}
                     </div>
                </div>
            )}

            {state.prepStep === PreparationStep.WHISK && (
                <div className="w-full h-full flex items-center justify-center">
                    <WhiskingGame 
                        onComplete={handleWhiskComplete} 
                        color={state.selectedMatcha?.color || '#4ADE80'} 
                    />
                </div>
            )}

            {state.prepStep === PreparationStep.POUR_MILK && (
                 <div className="text-center w-full max-w-md">
                 <h3 className="text-2xl font-bold text-stone-700 mb-8">Add {state.selectedMilk?.name}</h3>
                 <div className="relative w-48 h-64 mx-auto mb-8 bg-transparent border-b-4 border-l-4 border-r-4 border-stone-300 rounded-b-3xl overflow-hidden">
                     {/* Measurement Line */}
                     <div className="absolute top-[34%] w-full border-t-2 border-dashed border-stone-400 z-10 opacity-50 flex justify-end px-2">
                        <span className="text-[10px] text-stone-500 -mt-4">MAX</span>
                     </div>

                     {/* Matcha Base */}
                     <div className="absolute bottom-0 w-full h-1/3" style={{ backgroundColor: state.selectedMatcha?.color }}></div>
                     {/* Milk filling */}
                     <div 
                        className="absolute bottom-1/3 left-0 w-full transition-all duration-100 ease-linear opacity-90"
                        style={{ height: `${state.milkLevel * 0.66}%`, backgroundColor: state.selectedMilk?.color || '#fff' }}
                     />
                 </div>
                 
                 {state.milkLevel < 100 && (
                     <Button 
                        onMouseDown={() => startPouring('milk')}
                        onMouseUp={stopPouring}
                        onMouseLeave={stopPouring}
                        onTouchStart={() => startPouring('milk')}
                        onTouchEnd={stopPouring}
                        className="select-none touch-none"
                     >Hold to Pour</Button>
                 )}
            </div>
            )}

        </div>
      </div>
    );
  };

  const renderResultScreen = () => {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-matcha-100 p-6 relative z-10">
         <div className="bg-white p-8 md:p-12 rounded-[3rem] shadow-xl max-w-2xl w-full text-center border-8 border-matcha-200">
            <h2 className="text-4xl font-bold text-matcha-900 mb-2">Order Up!</h2>
            <div className="text-stone-400 text-sm uppercase tracking-widest mb-8">Ideally served warm</div>
            
            <div className="relative mx-auto w-64 h-64 mb-8">
                {/* Final Product Visual Composition */}
                <div className="absolute inset-0 flex items-center justify-center z-10">
                    <img 
                        src={state.selectedCup?.imagePath} 
                        alt="Cup" 
                        className="w-full h-full object-contain drop-shadow-lg" 
                    />
                </div>
                {/* Overlay color to simulate drink content inside generic cup image */}
                {/* We use mix-blend-multiply so the color shows inside the white parts of the drawn cup */}
                <div 
                    className="absolute top-1/3 left-10 right-10 bottom-8 rounded-b-3xl mix-blend-multiply opacity-60 z-20" 
                    style={{ backgroundColor: state.selectedMatcha?.color }}
                />
                <div className="absolute -top-4 -right-4 z-30 bg-yellow-400 text-yellow-900 font-bold px-4 py-2 rounded-full transform rotate-12 shadow-lg">
                    Score: {state.whiskScore}
                </div>
            </div>

            <div className="bg-stone-50 p-6 rounded-2xl border-2 border-stone-100 mb-8">
                <h3 className="font-bold text-stone-600 mb-2 flex items-center justify-center gap-2">
                    <Sparkles size={16} /> Tea Master's Review
                </h3>
                {state.isReviewLoading ? (
                    <p className="text-stone-400 animate-pulse">Consulting the spirits...</p>
                ) : (
                    <p className="text-stone-800 font-medium italic">"{state.reviewText}"</p>
                )}
            </div>

            <Button onClick={handleReset} variant="primary" className="flex items-center gap-2 mx-auto">
                <RefreshCcw size={20} /> Make Another
            </Button>
         </div>
      </div>
    );
  };

  return (
    <div className="font-sans text-stone-800 relative bg-matcha-50 overflow-hidden">
      {renderBackground()}
      {state.phase === GamePhase.START && renderStartScreen()}
      {state.phase === GamePhase.SELECTION && renderSelectionScreen()}
      {state.phase === GamePhase.PREPARATION && renderPreparationScreen()}
      {state.phase === GamePhase.RESULT && renderResultScreen()}
    </div>
  );
};

export default App;
