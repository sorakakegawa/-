import { useState, useRef, useEffect } from "react";
import { Trash2, Copy, RotateCw } from "lucide-react";
import type { PartLayer } from "./AddPartModal";

interface InteractivePartProps {
  part: PartLayer;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updatedPart: PartLayer) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

export function InteractivePart({
  part,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  onDuplicate
}: InteractivePartProps) {
  const partRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [rotationStart, setRotationStart] = useState(0);
  const [showDeleteButton, setShowDeleteButton] = useState(false);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    onSelect();
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    setDragStart({
      x: clientX - part.position.x,
      y: clientY - part.position.y
    });
    setIsDragging(true);

    // Long press detection
    longPressTimer.current = setTimeout(() => {
      setShowDeleteButton(true);
    }, 500);
  };

  const handleMouseMove = (e: MouseEvent | TouchEvent) => {
    if (!isDragging && !isRotating) return;

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    if (isDragging) {
      const newX = Math.max(0, Math.min(300, clientX - dragStart.x)); // Constrain to canvas
      const newY = Math.max(0, Math.min(400, clientY - dragStart.y));

      onUpdate({
        ...part,
        position: { x: newX, y: newY }
      });
    }

    if (isRotating && partRef.current) {
      const rect = partRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const angle = Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
      const newRotation = Math.round((angle + 90) % 360);
      
      onUpdate({
        ...part,
        rotation: newRotation
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsRotating(false);
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
  };

  const handleRotationHandleDown = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    setIsRotating(true);
    
    if (partRef.current) {
      const rect = partRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      
      const angle = Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
      setRotationStart(angle);
    }
  };

  useEffect(() => {
    if (isDragging || isRotating) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('touchmove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchend', handleMouseUp);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('touchmove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        window.removeEventListener('touchend', handleMouseUp);
      };
    }
  }, [isDragging, isRotating, dragStart, part]);

  return (
    <>
      <div
        ref={partRef}
        className={`absolute cursor-move select-none transition-transform ${
          isSelected ? "border-2 border-[#3B82F6]" : "border-2 border-transparent"
        }`}
        style={{
          left: `${part.position.x}px`,
          top: `${part.position.y}px`,
          transform: `rotate(${part.rotation}deg) scale(${part.scale})`,
          transformOrigin: "center",
          backgroundColor: part.color,
          padding: "12px 16px",
          borderRadius: "8px",
          boxShadow: isSelected ? "0 0 0 2px rgba(59, 130, 246, 0.2)" : "0 2px 4px rgba(0,0,0,0.1)",
          touchAction: "none",
          minWidth: "60px",
          minHeight: "40px"
        }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleMouseDown}
      >
        <div className="text-sm pointer-events-none">
          {part.name}
        </div>
        <div className="text-xs text-gray-600 pointer-events-none">
          {part.material}
        </div>

        {/* Rotation Handle */}
        {isSelected && (
          <div
            className="absolute -top-2 -right-2 w-8 h-8 bg-[#3B82F6] rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-lg"
            style={{ touchAction: "none" }}
            onMouseDown={handleRotationHandleDown}
            onTouchStart={handleRotationHandleDown}
          >
            <RotateCw className="w-4 h-4 text-white" />
          </div>
        )}

        {/* Delete Button (shown on long press) */}
        {isSelected && showDeleteButton && (
          <button
            className="absolute -bottom-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center shadow-lg active:bg-red-600"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            onTouchStart={(e) => {
              e.stopPropagation();
            }}
          >
            <Trash2 className="w-4 h-4 text-white" />
          </button>
        )}
      </div>

      {/* Mini Toolbar - Appears when part is selected */}
      {isSelected && (
        <div 
          className="fixed top-28 left-0 right-0 z-30 mx-auto w-fit"
          style={{ maxWidth: "390px" }}
        >
          <div className="bg-white rounded-lg shadow-lg border border-[#EAEAEA] px-4 py-2 flex items-center justify-between gap-4">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="flex items-center gap-1.5 text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span className="text-sm">削除</span>
            </button>

            <div className="flex items-center gap-1.5 text-gray-600">
              <RotateCw className="w-4 h-4" />
              <span className="text-sm tabular-nums">{part.rotation}°</span>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate();
              }}
              className="flex items-center gap-1.5 text-[#FF5A5F] hover:bg-[#FF5A5F]/10 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Copy className="w-4 h-4" />
              <span className="text-sm">複製</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
