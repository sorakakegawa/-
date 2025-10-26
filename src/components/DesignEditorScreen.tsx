import { ArrowLeft, ImagePlus, Palette, Sparkles } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Button } from "./ui/button";
import { useState } from "react";

interface DesignEditorScreenProps {
  onNavigate: (screen: string) => void;
  category?: string;
}

export function DesignEditorScreen({ onNavigate, category }: DesignEditorScreenProps) {
  const [selectedColor, setSelectedColor] = useState("#FFFFFF");
  
  const categoryImages: Record<string, string> = {
    tshirt: "https://images.unsplash.com/photo-1574180566232-aaad1b5b8450?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGl0ZSUyMHQtc2hpcnQlMjBtb2NrdXB8ZW58MXx8fHwxNzYxMzEzODQ3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    hoodie: "https://images.unsplash.com/photo-1663573688938-2b3e7ea2ab33?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob29kaWUlMjBtb2NrdXAlMjB3aGl0ZXxlbnwxfHx8fDE3NjEzOTk3MTV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    bag: "https://images.unsplash.com/photo-1574365569389-a10d488ca3fb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0b3RlJTIwYmFnJTIwbW9ja3VwfGVufDF8fHx8MTc2MTMyMDE3OXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    cap: "https://images.unsplash.com/photo-1737666636073-f15d9762cf83?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYXNlYmFsbCUyMGNhcCUyMG1vY2t1cHxlbnwxfHx8fDE3NjEzOTk3MTV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    jacket: "https://images.unsplash.com/photo-1727516299214-c4d54704b045?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxqYWNrZXQlMjBjbG90aGluZ3xlbnwxfHx8fDE3NjEzMDc1NjF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  };

  const mockupImage = category ? categoryImages[category] : categoryImages.tshirt;

  return (
    <div className="flex flex-col h-screen bg-white" style={{ maxWidth: "390px", margin: "0 auto" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-[#EAEAEA]">
        <button onClick={() => onNavigate("home")} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="w-6 h-6 text-[#1A1A1A]" />
        </button>
        <h2 className="text-[#1A1A1A]">デザイン編集</h2>
        <div className="w-10" /> {/* Spacer for centering */}
      </div>

      {/* Main Design Area */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
        <div className="relative w-full max-w-sm">
          {/* Locked Mockup */}
          <div className="relative rounded-xl overflow-hidden bg-gray-50" style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
            <ImageWithFallback
              src={mockupImage}
              alt="Clothing mockup"
              className="w-full h-auto"
            />
            
            {/* Editable Design Layer Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-48 border-2 border-dashed border-[#FF5A5F] rounded-lg bg-white/50 backdrop-blur-sm flex items-center justify-center pointer-events-auto cursor-move">
                <div className="text-center">
                  <ImagePlus className="w-12 h-12 text-[#FF5A5F] mx-auto mb-2" />
                  <p className="text-sm text-[#1A1A1A]">デザインを追加</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Toolbar */}
      <div className="px-4 pb-4">
        <div className="flex justify-center gap-4 mb-4">
          <button
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white border border-[#EAEAEA] hover:border-[#FF5A5F] transition-colors"
            style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
          >
            <ImagePlus className="w-6 h-6 text-[#FF5A5F]" />
            <span className="text-xs text-[#1A1A1A]">画像追加</span>
          </button>

          <button
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white border border-[#EAEAEA] hover:border-[#FF5A5F] transition-colors"
            style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
          >
            <Palette className="w-6 h-6 text-[#FF5A5F]" />
            <span className="text-xs text-[#1A1A1A]">色変更</span>
          </button>

          <button
            onClick={() => onNavigate("processing")}
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white border border-[#EAEAEA] hover:border-[#FF5A5F] transition-colors"
            style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
          >
            <Sparkles className="w-6 h-6 text-[#FF5A5F]" />
            <span className="text-xs text-[#1A1A1A]">加工</span>
          </button>
        </div>

        {/* Save Button */}
        <Button
          onClick={() => onNavigate("preview")}
          className="w-full py-6 rounded-xl bg-[#FF5A5F] hover:bg-[#FF5A5F]/90 text-white"
        >
          デザインを保存
        </Button>
      </div>
    </div>
  );
}
