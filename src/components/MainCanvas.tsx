import { useState, useRef, useEffect } from "react";
import { 
  ChevronLeft, Upload, Palette, Settings, Plus, 
  Tag, Save, CheckCircle, Info, Camera, X,
  ZoomIn, ZoomOut, Lock, Unlock, Undo, Redo
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { AddMockupModal } from "./AddMockupModal";
import { AddDesignModal, type DesignLayer } from "./AddDesignModal";
import { AddPartModal, type PartLayer } from "./AddPartModal";
import { AddTextModal, type TextLayer } from "./AddTextModal";
import { InfoBookModal } from "./InfoBookModal";
import { InteractivePart } from "./InteractivePart";

interface Mockup {
  id: string;
  name: string;
  image: string;
  imageFront: string;
  imageBack: string;
  color: string;
  category?: string;
}

interface HistoryState {
  mockup: Mockup | null;
  mockupColor: string;
  mockupView: "front" | "back";
  designs: DesignLayer[];
  parts: PartLayer[];
  texts: TextLayer[];
}

export function MainCanvas() {
  const [mockup, setMockup] = useState<Mockup | null>(null);
  const [mockupColor, setMockupColor] = useState("#FFFFFF");
  const [mockupView, setMockupView] = useState<"front" | "back">("front");
  const [designs, setDesigns] = useState<DesignLayer[]>([]);
  const [parts, setParts] = useState<PartLayer[]>([]);
  const [texts, setTexts] = useState<TextLayer[]>([]);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  const [referencePhoto, setReferencePhoto] = useState<string | null>(null);
  const [showRefLightbox, setShowRefLightbox] = useState(false);
  
  const [showMockupModal, setShowMockupModal] = useState(false);
  const [showDesignModal, setShowDesignModal] = useState(false);
  const [showPartModal, setShowPartModal] = useState(false);
  const [showTextModal, setShowTextModal] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showInfoBook, setShowInfoBook] = useState(false);
  
  const [zoomLevel, setZoomLevel] = useState(1);
  
  // v20 States
  const [isLocked, setIsLocked] = useState(false);
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Save to history when state changes
  useEffect(() => {
    if (mockup) {
      const newState: HistoryState = {
        mockup,
        mockupColor,
        mockupView,
        designs,
        parts,
        texts
      };
      
      const isDifferent = historyIndex < 0 || 
        JSON.stringify(newState) !== JSON.stringify(history[historyIndex]);
      
      if (isDifferent) {
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(newState);
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
      }
    }
  }, [mockup, mockupColor, mockupView, designs, parts, texts]);

  // Swipe gesture detection
  useEffect(() => {
    if (!mockup || isLocked) return;

    const handleTouchStart = (e: TouchEvent) => {
      setTouchStart({
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
      });
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStart) return;

      const touchEnd = {
        x: e.changedTouches[0].clientX,
        y: e.changedTouches[0].clientY
      };

      const deltaX = touchEnd.x - touchStart.x;
      const deltaY = touchEnd.y - touchStart.y;

      if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX > 0 && mockupView === "back") {
          setMockupView("front");
          if (navigator.vibrate) navigator.vibrate(10);
        } else if (deltaX < 0 && mockupView === "front") {
          setMockupView("back");
          if (navigator.vibrate) navigator.vibrate(10);
        }
      }

      setTouchStart(null);
    };

    const canvas = canvasRef.current;
    if (canvas) {
      canvas.addEventListener("touchstart", handleTouchStart);
      canvas.addEventListener("touchend", handleTouchEnd);
      return () => {
        canvas.removeEventListener("touchstart", handleTouchStart);
        canvas.removeEventListener("touchend", handleTouchEnd);
      };
    }
  }, [mockup, isLocked, touchStart, mockupView]);

  // Auto-save
  useEffect(() => {
    const interval = setInterval(() => {
      if (mockup) {
        const data = {
          mockup,
          mockupColor,
          mockupView,
          designs,
          parts,
          texts,
          referencePhoto,
          timestamp: Date.now()
        };
        localStorage.setItem("stitchify_draft", JSON.stringify(data));
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [mockup, designs, parts, texts, mockupColor, referencePhoto]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevState = history[historyIndex - 1];
      setMockup(prevState.mockup);
      setMockupColor(prevState.mockupColor);
      setMockupView(prevState.mockupView);
      setDesigns(prevState.designs);
      setParts(prevState.parts);
      setTexts(prevState.texts);
      setHistoryIndex(historyIndex - 1);
      if (navigator.vibrate) navigator.vibrate(10);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      setMockup(nextState.mockup);
      setMockupColor(nextState.mockupColor);
      setMockupView(nextState.mockupView);
      setDesigns(nextState.designs);
      setParts(nextState.parts);
      setTexts(nextState.texts);
      setHistoryIndex(historyIndex + 1);
      if (navigator.vibrate) navigator.vibrate(10);
    }
  };

  const handleToggleLock = () => {
    setIsLocked(!isLocked);
    if (navigator.vibrate) navigator.vibrate(15);
  };

  const handleAddMockup = (newMockup: any) => {
    setMockup({ ...newMockup, color: mockupColor });
    setShowMockupModal(false);
    if (navigator.vibrate) navigator.vibrate(10);
  };

  const handleAddDesign = (design: DesignLayer, refPhoto?: string) => {
    setDesigns([...designs, design]);
    if (refPhoto) {
      setReferencePhoto(refPhoto);
    }
    setShowDesignModal(false);
    if (navigator.vibrate) navigator.vibrate(10);
  };

  const handleAddPart = (part: PartLayer) => {
    setParts([...parts, part]);
    setShowPartModal(false);
    if (navigator.vibrate) navigator.vibrate(10);
  };

  const handleAddText = (text: TextLayer) => {
    setTexts([...texts, text]);
    setShowTextModal(false);
    if (navigator.vibrate) navigator.vibrate(10);
  };

  const handleSave = () => {
    const data = {
      mockup,
      mockupColor,
      mockupView,
      designs,
      parts,
      texts,
      referencePhoto,
      timestamp: Date.now()
    };
    localStorage.setItem("stitchify_draft", JSON.stringify(data));
    if (navigator.vibrate) navigator.vibrate(15);
  };

  const handleComplete = () => {
    handleSave();
    if (navigator.vibrate) navigator.vibrate([10, 50, 10]);
  };

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        setReferencePhoto(evt.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const colorPalette = [
    { name: "白", value: "#FFFFFF" },
    { name: "黒", value: "#000000" },
    { name: "グレー", value: "#808080" },
    { name: "ネイビー", value: "#000080" },
    { name: "赤", value: "#FF0000" },
    { name: "青", value: "#0000FF" },
    { name: "緑", value: "#008000" },
    { name: "ベージュ", value: "#F5F5DC" },
  ];

  const tools = [
    { id: "color", icon: Palette, label: "カラー変更", action: () => setShowColorPicker(true) },
    { id: "upload", icon: Upload, label: "アップロード", action: () => setShowDesignModal(true) },
    { id: "parts", icon: Plus, label: "パーツ追加", action: () => setShowPartModal(true) },
    { id: "tag", icon: Tag, label: "タグ配置", action: () => setShowTextModal(true) },
    { id: "save", icon: Save, label: "保存", action: handleSave },
    { id: "complete", icon: CheckCircle, label: "完成", action: handleComplete },
  ];

  return (
    <div 
      className="relative h-screen overflow-hidden w-full"
      style={{
        background: "linear-gradient(to bottom, #F8F9FB 0%, #ECEEF2 100%)",
        fontFamily: "Inter, 'Noto Sans JP', -apple-system, system-ui, sans-serif"
      }}
    >
      {/* Frosted Glass Header */}
      <header 
        className="relative z-40 flex items-center justify-between px-3"
        style={{
          height: "52px",
          background: "rgba(255, 255, 255, 0.2)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.3)"
        }}
      >
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-1 text-gray-700 hover:text-gray-900 transition-colors"
          style={{ fontSize: "14px" }}
        >
          <ChevronLeft className="w-5 h-5" />
          <span>戻る</span>
        </button>

        <h1 className="absolute left-1/2 transform -translate-x-1/2 text-gray-900 font-medium">
          デザイン
        </h1>

      </header>

      {/* Control Bar - Below Header */}
      {mockup && (
        <div 
          className="relative z-40 flex items-center justify-between px-3"
          style={{
            height: "52px",
            background: "rgba(255, 255, 255, 0.2)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            borderBottom: "1px solid rgba(255, 255, 255, 0.3)"
          }}
        >
          {/* Left: Lock + Undo + Redo */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleLock}
              className="flex items-center justify-center rounded-full transition-all active:scale-95"
              style={{
                width: "40px",
                height: "40px",
                background: "rgba(255, 255, 255, 0.3)",
                border: isLocked ? "2px solid #FF5A5F" : "1px solid rgba(255, 255, 255, 0.4)",
                boxShadow: isLocked 
                  ? "0 0 0 2px rgba(255, 90, 95, 0.2)" 
                  : "0 1px 4px rgba(0, 0, 0, 0.08)"
              }}
              title={isLocked ? "固定解除" : "画面固定"}
            >
              {isLocked ? (
                <Lock className="w-4.5 h-4.5" style={{ color: "#FF5A5F" }} />
              ) : (
                <Unlock className="w-4.5 h-4.5 text-gray-700" />
              )}
            </button>

            <button
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              className="flex items-center justify-center rounded-lg transition-all active:scale-95"
              style={{
                width: "40px",
                height: "40px",
                background: "rgba(255, 255, 255, 0.25)",
                border: "1px solid rgba(255, 255, 255, 0.4)",
                opacity: historyIndex <= 0 ? 0.4 : 1,
                cursor: historyIndex <= 0 ? "not-allowed" : "pointer"
              }}
            >
              <Undo className="w-4.5 h-4.5 text-gray-700" />
            </button>

            <button
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              className="flex items-center justify-center rounded-lg transition-all active:scale-95"
              style={{
                width: "40px",
                height: "40px",
                background: "rgba(255, 255, 255, 0.25)",
                border: "1px solid rgba(255, 255, 255, 0.4)",
                opacity: historyIndex >= history.length - 1 ? 0.4 : 1,
                cursor: historyIndex >= history.length - 1 ? "not-allowed" : "pointer"
              }}
            >
              <Redo className="w-4.5 h-4.5 text-gray-700" />
            </button>
          </div>

          {/* Center: Front/Back Toggle */}
          <div
            className="relative flex items-center"
            style={{
              width: "100px",
              height: "40px",
              background: "rgba(0, 0, 0, 0.06)",
              borderRadius: "20px",
              padding: "3px"
            }}
          >
            <div
              className="absolute top-1 bottom-1 transition-all duration-300 ease-out"
              style={{
                left: mockupView === "front" ? "3px" : "calc(50% - 3px)",
                width: "calc(50% + 3px)",
                background: "#FFFFFF",
                borderRadius: "17px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.12)"
              }}
            />
            <button
              onClick={() => {
                setMockupView("front");
                if (navigator.vibrate) navigator.vibrate(10);
              }}
              className="relative z-10 flex-1 text-center text-sm font-medium transition-colors"
              style={{
                color: mockupView === "front" ? "#000000" : "#666666"
              }}
            >
              表
            </button>
            <button
              onClick={() => {
                setMockupView("back");
                if (navigator.vibrate) navigator.vibrate(10);
              }}
              className="relative z-10 flex-1 text-center text-sm font-medium transition-colors"
              style={{
                color: mockupView === "back" ? "#000000" : "#666666"
              }}
            >
              裏
            </button>
          </div>

          {/* Right: Reference Photo Upload */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors active:scale-95"
            style={{
              height: "40px",
              background: "rgba(255, 255, 255, 0.3)",
              borderRadius: "8px",
              border: "1px solid rgba(255, 255, 255, 0.4)"
            }}
          >
            <Camera className="w-4.5 h-4.5" />
            <span>参考写真</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleReferenceUpload}
            className="hidden"
          />
        </div>
      )}

      {/* Main Canvas Area */}
      <div 
        ref={canvasRef}
        className="relative"
        style={{ 
          height: mockup ? "calc(100vh - 52px - 52px - 76px)" : "calc(100vh - 52px - 76px)",
          padding: "8px"
        }}
      >
        {!mockup ? (
          // Empty State
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <h2 className="text-2xl font-medium text-gray-900 mb-3">
              デザインを始めましょう
            </h2>
            <p className="text-sm text-gray-600 mb-8">
              モックアップを選んで、<br />あなたのアイデアを形にしよう
            </p>
            <button
              onClick={() => setShowMockupModal(true)}
              className="px-8 py-3 font-medium rounded-xl transition-all active:scale-95"
              style={{
                background: "rgba(255, 255, 255, 0.4)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                border: "1px solid rgba(255, 255, 255, 0.6)",
                color: "#000000",
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.1)"
              }}
            >
              モックアップを選択
            </button>
          </div>
        ) : (
          // Canvas with Mockup
          <div 
            className="h-full flex items-center justify-center"
            style={{
              transform: `scale(${zoomLevel})`,
              transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
            }}
          >
            <div
              className="relative bg-white rounded-2xl shadow-2xl"
              style={{
                width: "min(85vw, 340px)",
                height: "min(60vh, 460px)",
                boxShadow: "0 20px 60px rgba(0, 0, 0, 0.15)"
              }}
            >
              {/* Mockup Image */}
              <div className="absolute inset-0 rounded-2xl overflow-hidden">
                <ImageWithFallback
                  src={mockupView === "front" ? mockup.imageFront : mockup.imageBack}
                  alt={mockup.name}
                  className="w-full h-full object-contain"
                  style={{ filter: "grayscale(100%)" }}
                />
              </div>

              {/* Color Overlay */}
              <div
                className="absolute inset-0 rounded-2xl"
                style={{
                  backgroundColor: mockupColor,
                  mixBlendMode: "multiply",
                  pointerEvents: "none"
                }}
              />

              {/* Design Layers */}
              {designs.map((design) => (
                <div
                  key={design.id}
                  className={`absolute cursor-move transition-all ${
                    selectedLayer === design.id ? "ring-2 ring-[#FF5A5F] ring-offset-2" : ""
                  }`}
                  style={{
                    left: `${design.position.x}px`,
                    top: `${design.position.y}px`,
                    width: `${design.size.width}px`,
                    height: `${design.size.height}px`
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedLayer(design.id);
                  }}
                >
                  <img
                    src={design.image}
                    alt="Design"
                    className="w-full h-full object-contain"
                  />
                </div>
              ))}

              {/* Parts */}
              {parts.map((part) => (
                <InteractivePart
                  key={part.id}
                  part={part}
                  isSelected={selectedLayer === part.id}
                  onSelect={() => setSelectedLayer(part.id)}
                  onUpdate={(updatedPart) => {
                    setParts(parts.map((p) => (p.id === updatedPart.id ? updatedPart : p)));
                  }}
                  onDelete={() => {
                    setParts(parts.filter((p) => p.id !== part.id));
                    setSelectedLayer(null);
                  }}
                  onDuplicate={() => {
                    const newPart: PartLayer = {
                      ...part,
                      id: `part-${Date.now()}`,
                      position: { x: part.position.x + 20, y: part.position.y + 20 }
                    };
                    setParts([...parts, newPart]);
                  }}
                />
              ))}

              {/* Text Layers */}
              {texts.map((text) => (
                <div
                  key={text.id}
                  className={`absolute cursor-move px-2 py-1 transition-all ${
                    selectedLayer === text.id ? "ring-2 ring-[#FF5A5F] ring-offset-2" : ""
                  }`}
                  style={{
                    left: `${text.position.x}px`,
                    top: `${text.position.y}px`,
                    fontFamily: text.font,
                    fontSize: `${text.size}px`,
                    color: text.color,
                    textAlign: text.alignment
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedLayer(text.id);
                  }}
                >
                  {text.text}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Fixed Reference Photo - Top Right */}
        {referencePhoto && (
          <div
            className="absolute z-30 rounded-xl overflow-hidden shadow-lg cursor-pointer"
            style={{
              right: "12px",
              top: "12px",
              width: "80px",
              height: "80px",
              border: "2px solid rgba(255, 255, 255, 0.8)",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)"
            }}
            onClick={() => setShowRefLightbox(true)}
          >
            <img
              src={referencePhoto}
              alt="Reference"
              className="w-full h-full object-cover"
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                setReferencePhoto(null);
              }}
              className="absolute top-1 right-1 w-5 h-5 bg-black bg-opacity-50 rounded-full flex items-center justify-center text-white hover:bg-opacity-70 transition-all"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Zoom Controls */}
        {mockup && (
          <div className="absolute bottom-3 right-3 flex flex-col gap-2">
            <button
              onClick={() => setZoomLevel(Math.min(2.5, zoomLevel + 0.25))}
              className="w-9 h-9 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-all"
              style={{ border: "1px solid rgba(0, 0, 0, 0.05)" }}
            >
              <ZoomIn className="w-4 h-4 text-gray-700" />
            </button>
            <button
              onClick={() => setZoomLevel(Math.max(0.85, zoomLevel - 0.25))}
              className="w-9 h-9 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-all"
              style={{ border: "1px solid rgba(0, 0, 0, 0.05)" }}
            >
              <ZoomOut className="w-4 h-4 text-gray-700" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Smart Toolbar - Full Width */}
      <div 
        className="absolute bottom-0 left-0 right-0 z-40"
        style={{ height: "76px" }}
      >
        <div
          className="h-full flex items-center gap-2 px-3"
          style={{
            background: "rgba(255, 255, 255, 0.25)",
            backdropFilter: "blur(22px)",
            WebkitBackdropFilter: "blur(22px)",
            borderTop: "1px solid rgba(255, 255, 255, 0.4)",
            boxShadow: "0 -4px 24px rgba(0, 0, 0, 0.05)",
            overflowX: "auto",
            scrollbarWidth: "none",
            msOverflowStyle: "none"
          }}
        >
          <style>{`
            div::-webkit-scrollbar {
              display: none;
            }
          `}</style>
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={tool.action}
              className="flex flex-col items-center justify-center gap-1 px-3 py-2 min-w-[68px] hover:bg-white hover:bg-opacity-25 rounded-xl transition-all flex-shrink-0 active:scale-95"
              title={tool.label}
            >
              <tool.icon 
                className="w-6 h-6" 
                style={{ 
                  color: tool.id === "complete" ? "#FF5A5F" : "#374151",
                  strokeWidth: tool.id === "complete" ? 2.5 : 2
                }} 
              />
              <span className="text-xs font-medium text-gray-700 whitespace-nowrap">
                {tool.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Reference Photo Lightbox */}
      {showRefLightbox && referencePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{
            background: "rgba(0, 0, 0, 0.85)",
            backdropFilter: "blur(12px)"
          }}
          onClick={() => setShowRefLightbox(false)}
        >
          <div className="relative max-w-[90%] max-h-[90%]">
            <img
              src={referencePhoto}
              alt="Reference Full"
              className="max-w-full max-h-full rounded-xl"
            />
            <button
              onClick={() => setShowRefLightbox(false)}
              className="absolute top-4 right-4 w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-white hover:bg-opacity-30 transition-all"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {/* Color Picker Modal */}
      {showColorPicker && (
        <div
          className="fixed inset-0 z-50 flex items-end"
          style={{
            background: "rgba(0, 0, 0, 0.4)",
            backdropFilter: "blur(4px)"
          }}
          onClick={() => setShowColorPicker(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl p-5 pb-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-medium text-gray-900 mb-3">カラーを選択</h3>
            <div className="grid grid-cols-4 gap-2.5">
              {colorPalette.map((color) => (
                <button
                  key={color.value}
                  onClick={() => {
                    setMockupColor(color.value);
                    setShowColorPicker(false);
                    if (navigator.vibrate) navigator.vibrate(10);
                  }}
                  className="aspect-square rounded-xl border-4 transition-all hover:scale-105"
                  style={{
                    backgroundColor: color.value,
                    borderColor: mockupColor === color.value ? "#FF5A5F" : "transparent",
                    boxShadow: mockupColor === color.value 
                      ? "0 4px 12px rgba(255, 90, 95, 0.3)" 
                      : "0 2px 8px rgba(0, 0, 0, 0.1)"
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <AddMockupModal
        open={showMockupModal}
        onClose={() => setShowMockupModal(false)}
        onSelectMockup={handleAddMockup}
      />

      <AddDesignModal
        open={showDesignModal}
        onClose={() => setShowDesignModal(false)}
        onAddDesign={handleAddDesign}
      />

      <AddPartModal
        open={showPartModal}
        onClose={() => setShowPartModal(false)}
        onAddPart={handleAddPart}
      />

      <AddTextModal
        open={showTextModal}
        onClose={() => setShowTextModal(false)}
        onAddText={handleAddText}
      />

      <InfoBookModal
        open={showInfoBook}
        onClose={() => setShowInfoBook(false)}
      />
    </div>
  );
}