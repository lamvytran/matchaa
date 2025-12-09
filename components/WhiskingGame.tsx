
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GameState } from '../types';
import { WHISK_SVG } from '../constants';

interface WhiskingGameProps {
  onComplete: (score: number) => void;
  color: string;
}

export const WhiskingGame: React.FC<WhiskingGameProps> = ({ onComplete, color }) => {
  const [score, setScore] = useState(0);
  const [isWhisking, setIsWhisking] = useState(false);
  const [bubbles, setBubbles] = useState<{id: number, x: number, y: number, size: number}[]>([]);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  
  const bowlRef = useRef<HTMLDivElement>(null);
  const lastAngleRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  
  // Track cursor position for the custom whisk visual
  const updateCursorPos = useCallback((e: MouseEvent | React.MouseEvent) => {
    // We want the whisk to be relative to the container if possible, 
    // or fixed to viewport. Viewport is easier for following.
    setCursorPos({ x: e.clientX, y: e.clientY });
  }, []);

  const handleMouseDown = () => setIsWhisking(true);
  const handleMouseUp = () => {
    setIsWhisking(false);
    lastAngleRef.current = null;
  };

  const calculateAngle = (x: number, y: number, cx: number, cy: number) => {
    return Math.atan2(y - cy, x - cx);
  };

  const handleMouseMove = useCallback((e: React.MouseEvent | MouseEvent) => {
    updateCursorPos(e);
    
    if (!isWhisking || !bowlRef.current) return;

    const rect = bowlRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const currentAngle = calculateAngle(e.clientX, e.clientY, centerX, centerY);

    if (lastAngleRef.current !== null) {
      let delta = Math.abs(currentAngle - lastAngleRef.current);
      // Handle the wraparound case (e.g. going from PI to -PI)
      if (delta > Math.PI) {
        delta = 2 * Math.PI - delta;
      }

      // Add to progress if moving significantly
      if (delta > 0.1) {
        progressRef.current += delta * 3; // Multiplier for speed
        
        // Cap progress at 100
        const newScore = Math.min(100, Math.floor(progressRef.current));
        setScore(newScore);

        // Add bubbles visually
        if (Math.random() > 0.8) {
          const newBubble = {
            id: Date.now() + Math.random(),
            x: Math.random() * 80 + 10, // % position
            y: Math.random() * 80 + 10,
            size: Math.random() * 10 + 5
          };
          setBubbles(prev => [...prev.slice(-15), newBubble]);
        }
      }
    }

    lastAngleRef.current = currentAngle;
  }, [isWhisking, updateCursorPos]);

  useEffect(() => {
    if (isWhisking) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isWhisking, handleMouseMove]);

  useEffect(() => {
    if (score >= 100) {
      onComplete(100);
    }
  }, [score, onComplete]);

  return (
    <div 
      className="flex flex-col items-center justify-center p-8 select-none cursor-none" 
      onMouseMove={updateCursorPos} // Ensure we track movement even when not clicking
    >
      <h3 className="text-2xl font-bold text-matcha-900 mb-4 animate-bounce">
        Whisk in circles! {score}%
      </h3>
      
      <div 
        ref={bowlRef}
        className="relative w-80 h-80 rounded-full border-8 border-stone-800 bg-stone-100 shadow-xl overflow-hidden active:scale-95 transition-transform duration-100"
        onMouseDown={handleMouseDown}
      >
        {/* Liquid Base */}
        <div 
          className="absolute bottom-0 w-full transition-all duration-300 ease-out"
          style={{ 
            height: '70%', 
            backgroundColor: color,
            opacity: 0.8 + (score / 500) // Gets more opaque as you whisk
          }}
        />

        {/* Froth Overlay */}
        <div 
          className="absolute top-0 left-0 w-full h-full pointer-events-none transition-opacity duration-300"
          style={{ 
            background: `radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 60%)`,
            opacity: score / 100
          }}
        />

        {/* Bubbles */}
        {bubbles.map(b => (
          <div
            key={b.id}
            className="absolute rounded-full bg-white/60 animate-ping"
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.size}px`,
              height: `${b.size}px`,
              animationDuration: '3s'
            }}
          />
        ))}

        {/* Hint when idle */}
        {!isWhisking && score < 5 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
               <div className="border-4 border-dashed border-stone-400 rounded-full w-40 h-40 animate-spin-slow"></div>
            </div>
        )}
      </div>

      <p className="mt-6 text-stone-500 font-medium">
        {isWhisking ? "Keep going!" : "Click & hold to whisk"}
      </p>

      {/* Custom Whisk Cursor */}
      <div 
        className="fixed pointer-events-none z-50 transform -translate-x-1/2 -translate-y-2/3"
        style={{ 
          left: cursorPos.x, 
          top: cursorPos.y,
          transform: `translate(-50%, -70%) rotate(${isWhisking ? '-15deg' : '0deg'})`
        }}
      >
        <div dangerouslySetInnerHTML={{ __html: WHISK_SVG }} className="w-24 h-24 drop-shadow-lg" />
      </div>
    </div>
  );
};
