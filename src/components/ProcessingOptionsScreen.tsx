import { X } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { ScrollArea } from "./ui/scroll-area";

interface ProcessingOptionsScreenProps {
  onNavigate: (screen: string) => void;
}

export function ProcessingOptionsScreen({ onNavigate }: ProcessingOptionsScreenProps) {
  const printMethods = [
    {
      id: "inkjet",
      label: "インクジェットプリント",
      image: "https://images.unsplash.com/photo-1693031630177-b897fb9d7154?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3JlZW4lMjBwcmludGluZyUyMHRleHRpbGV8ZW58MXx8fHwxNzYxMzk5NzE2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      id: "silkscreen",
      label: "シルクスクリーン",
      image: "https://images.unsplash.com/photo-1693031630177-b897fb9d7154?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3JlZW4lMjBwcmludGluZyUyMHRleHRpbGV8ZW58MXx8fHwxNzYxMzk5NzE2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      id: "transfer",
      label: "転写プリント",
      image: "https://images.unsplash.com/photo-1693031630177-b897fb9d7154?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3JlZW4lMjBwcmludGluZyUyMHRleHRpbGV8ZW58MXx8fHwxNzYxMzk5NzE2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    }
  ];

  const sewingOptions = [
    {
      id: "zipper",
      label: "チャック",
      image: "https://images.unsplash.com/photo-1635790073975-ac99496914e3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbWJyb2lkZXJ5JTIwZmFicmljfGVufDF8fHx8MTc2MTM5OTcxNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      id: "rib",
      label: "リブ",
      image: "https://images.unsplash.com/photo-1635790073975-ac99496914e3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbWJyb2lkZXJ5JTIwZmFicmljfGVufDF8fHx8MTc2MTM5OTcxNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      id: "hood",
      label: "フード",
      image: "https://images.unsplash.com/photo-1635790073975-ac99496914e3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbWJyb2lkZXJ5JTIwZmFicmljfGVufDF8fHx8MTc2MTM5OTcxNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    }
  ];

  const tags = [
    {
      id: "woven",
      label: "織りタグ",
      image: "https://images.unsplash.com/photo-1675239514439-1c128b0cffcd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbG90aGluZyUyMHRhZyUyMGxhYmVsfGVufDF8fHx8MTc2MTM5OTcxN3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      id: "printed",
      label: "プリントタグ",
      image: "https://images.unsplash.com/photo-1675239514439-1c128b0cffcd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbG90aGluZyUyMHRhZyUyMGxhYmVsfGVufDF8fHx8MTc2MTM5OTcxN3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      id: "leather",
      label: "レザータグ",
      image: "https://images.unsplash.com/photo-1675239514439-1c128b0cffcd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbG90aGluZyUyMHRhZyUyMGxhYmVsfGVufDF8fHx8MTc2MTM5OTcxN3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    }
  ];

  return (
    <div className="flex flex-col h-screen bg-white" style={{ maxWidth: "390px", margin: "0 auto" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-[#EAEAEA]">
        <h2 className="text-[#1A1A1A]">加工オプション</h2>
        <button
          onClick={() => onNavigate("preview")}
          className="px-4 py-2 text-[#FF5A5F] hover:bg-gray-50 rounded-lg transition-colors"
        >
          スキップ
        </button>
      </div>

      {/* Scrollable Options */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-8">
          {/* Print Methods Section */}
          <div>
            <h3 className="text-[#1A1A1A] mb-4">プリント方法</h3>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4">
              {printMethods.map((method) => (
                <button
                  key={method.id}
                  className="flex-shrink-0 w-40 p-3 rounded-xl border border-[#EAEAEA] hover:border-[#FF5A5F] transition-colors bg-white"
                  style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                >
                  <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 mb-3">
                    <ImageWithFallback
                      src={method.image}
                      alt={method.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-sm text-[#1A1A1A] text-center">{method.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Sewing Options Section */}
          <div>
            <h3 className="text-[#1A1A1A] mb-4">縫い付けオプション</h3>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4">
              {sewingOptions.map((option) => (
                <button
                  key={option.id}
                  className="flex-shrink-0 w-40 p-3 rounded-xl border border-[#EAEAEA] hover:border-[#FF5A5F] transition-colors bg-white"
                  style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                >
                  <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 mb-3">
                    <ImageWithFallback
                      src={option.image}
                      alt={option.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-sm text-[#1A1A1A] text-center">{option.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Tags Section */}
          <div>
            <h3 className="text-[#1A1A1A] mb-4">タグ</h3>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4">
              {tags.map((tag) => (
                <button
                  key={tag.id}
                  className="flex-shrink-0 w-40 p-3 rounded-xl border border-[#EAEAEA] hover:border-[#FF5A5F] transition-colors bg-white"
                  style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                >
                  <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 mb-3">
                    <ImageWithFallback
                      src={tag.image}
                      alt={tag.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-sm text-[#1A1A1A] text-center">{tag.label}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
