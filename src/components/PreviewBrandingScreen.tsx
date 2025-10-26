import { Download, Check } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Button } from "./ui/button";

interface PreviewBrandingScreenProps {
  onNavigate: (screen: string) => void;
}

export function PreviewBrandingScreen({ onNavigate }: PreviewBrandingScreenProps) {
  const brandElements = [
    {
      id: "tag",
      label: "ブランドタグ",
      image: "https://images.unsplash.com/photo-1675239514439-1c128b0cffcd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbG90aGluZyUyMHRhZyUyMGxhYmVsfGVufDF8fHx8MTc2MTM5OTcxN3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      id: "sticker",
      label: "ステッカー",
      image: "https://images.unsplash.com/photo-1724155090003-fd4e48ab8c8f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxicmFuZCUyMHN0aWNrZXIlMjBsYWJlbHxlbnwxfHx8fDE3NjEzOTk4MDh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      id: "box",
      label: "パッケージボックス",
      image: "https://images.unsplash.com/photo-1631010231888-777b6285ef84?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYWNrYWdpbmclMjBib3glMjBicmFuZHxlbnwxfHx8fDE3NjEzOTk4MDh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    }
  ];

  return (
    <div className="flex flex-col h-screen bg-white" style={{ maxWidth: "390px", margin: "0 auto" }}>
      {/* Header */}
      <div className="px-4 py-4 border-b border-[#EAEAEA]">
        <h2 className="text-[#1A1A1A] text-center">デザインプレビュー</h2>
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Final Mockup */}
        <div className="rounded-xl overflow-hidden bg-gray-50" style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1716110260578-723e285f8f8e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncmV5JTIwc3dlYXRzaGlydCUyMGZyb250JTIwZGV0YWlsfGVufDF8fHx8MTc2MTQ1MjA1Mnww&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Final design"
            className="w-full h-auto"
          />
        </div>

        {/* Brand Accessories Section */}
        <div>
          <h3 className="text-[#1A1A1A] mb-3">付属品を確認してください</h3>
          <div className="grid grid-cols-3 gap-3">
            {brandElements.map((element) => (
              <button
                key={element.id}
                className="flex flex-col gap-2 p-3 rounded-xl border border-[#EAEAEA] hover:border-[#FF5A5F] transition-colors bg-white relative"
                style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
              >
                <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                  <ImageWithFallback
                    src={element.image}
                    alt={element.label}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs text-[#1A1A1A] text-center leading-tight">
                  {element.label}
                </p>
                {/* Selection indicator */}
                <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#FF5A5F] flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Design Details */}
        <div className="p-4 rounded-xl bg-gray-50 space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">製品タイプ</span>
            <span className="text-sm text-[#1A1A1A]">Tシャツ</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">プリント方法</span>
            <span className="text-sm text-[#1A1A1A]">インクジェット</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">カラー</span>
            <span className="text-sm text-[#1A1A1A]">ホワイト</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 space-y-3 border-t border-[#EAEAEA]">
        <Button
          onClick={() => onNavigate("home")}
          className="w-full py-6 rounded-xl bg-[#FF5A5F] hover:bg-[#FF5A5F]/90 text-white"
        >
          デザインを確定
        </Button>
        <Button
          variant="outline"
          className="w-full py-6 rounded-xl border-[#FF5A5F] text-[#FF5A5F] hover:bg-[#FF5A5F]/10"
        >
          <Download className="w-5 h-5 mr-2" />
          エクスポート
        </Button>
      </div>
    </div>
  );
}