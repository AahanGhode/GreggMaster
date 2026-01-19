
import React, { useRef, useState, useEffect } from 'react';

interface StrokeCanvasProps {
  onDrawComplete: (dataUrl: string) => void;
  onStrokeStart?: () => void;
  width?: number;
  height?: number;
  clearTrigger?: number;
  ghostPath?: string; // Optional SVG path for tracing guide
  strokeColor?: string;
}

const StrokeCanvas: React.FC<StrokeCanvasProps> = ({ 
  onDrawComplete, 
  onStrokeStart,
  width = 300, 
  height = 200,
  clearTrigger = 0,
  ghostPath,
  strokeColor = '#1e3a8a' // Default to dark blue
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.lineWidth = 3;
        ctx.strokeStyle = strokeColor;
      }
      clearCanvas();
    }
  }, [clearTrigger, ghostPath]); // strokeColor handled separately for immediate effect

  // Allow stroke color to change mid-interaction (e.g., turning red on error)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.strokeStyle = strokeColor;
        }
    }
  }, [strokeColor]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw guidelines
        ctx.beginPath();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = '#e2e8f0';
        ctx.moveTo(0, canvas.height / 2);
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Draw Ghost Path if available
        if (ghostPath) {
           const p = new Path2D(ghostPath);
           ctx.save();
           // Center the path roughly in the canvas (assuming standard 100x100 coord system for strokes)
           // The strokes in constants are 0-100. Canvas is typically 300x200 or similar.
           // We scale it up.
           ctx.translate(canvas.width / 2 - 50 * 2, canvas.height / 2 - 50 * 2);
           ctx.scale(2, 2); 
           ctx.strokeStyle = 'rgba(30, 58, 138, 0.2)'; // Faint dark blue for ghost
           ctx.lineWidth = 4;
           ctx.stroke(p);
           ctx.restore();
        }

        // Always reset drawing style for user interaction
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 3;
      }
      setHasDrawn(false);
    }
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    setHasDrawn(true);
    if (onStrokeStart) onStrokeStart();
    
    const pos = getPos(e);
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.beginPath();
    ctx?.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const pos = getPos(e);
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.lineTo(pos.x, pos.y);
    ctx?.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing && canvasRef.current) {
      setIsDrawing(false);
      onDrawComplete(canvasRef.current.toDataURL());
    }
  };

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative border-2 border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 shadow-inner overflow-hidden cursor-crosshair">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="touch-none"
        />
        {!hasDrawn && !ghostPath && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-slate-300 dark:text-slate-600 select-none">
            Draw here...
          </div>
        )}
      </div>
      <button 
        onClick={clearCanvas}
        className="mt-2 text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium uppercase tracking-wider"
      >
        Clear Canvas
      </button>
    </div>
  );
};

export default StrokeCanvas;
