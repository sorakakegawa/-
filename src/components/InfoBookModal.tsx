import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { ScrollArea } from "./ui/scroll-area";

interface InfoBookModalProps {
  open: boolean;
  onClose: () => void;
}

export function InfoBookModal({ open, onClose }: InfoBookModalProps) {
  const materials = [
    {
      name: "コットン100%",
      features: ["吸水性：高", "通気性：良", "伸縮性：低", "シワ：つきやすい"],
      weight: "150-200g/m²",
      image: "https://images.unsplash.com/photo-1612744204774-5d0573587ee1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZXh0aWxlJTIwZmFicmljJTIwdGV4dHVyZXxlbnwxfHx8fDE3NjE0MDUxNDF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      name: "ポリエステル混紡",
      features: ["吸水性：中", "通気性：中", "伸縮性：中", "シワ：つきにくい"],
      weight: "180-220g/m²",
      image: "https://images.unsplash.com/photo-1612744204774-5d0573587ee1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZXh0aWxlJTIwZmFicmljJTIwdGV4dHVyZXxlbnwxfHx8fDE3NjE0MDUxNDF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      name: "スウェット裏起毛",
      features: ["保温性：高", "厚み：厚手", "伸縮性：高", "重量：重め"],
      weight: "280-350g/m²",
      image: "https://images.unsplash.com/photo-1612744204774-5d0573587ee1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZXh0aWxlJTIwZmFicmljJTIwdGV4dHVyZXxlbnwxfHx8fDE3NjE0MDUxNDF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    }
  ];

  const printMethods = [
    {
      name: "シルクスクリーン",
      features: [
        "質感：マットで厚み有",
        "色数：1色ごとに版代必要",
        "耐久性：非常に高い",
        "発色：鮮やか",
        "コスト：大量生産向き"
      ],
      image: "https://images.unsplash.com/photo-1693031630177-b897fb9d7154?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3JlZW4lMjBwcmludGluZyUyMHRleHRpbGV8ZW58MXx8fHwxNzYxMzk5NzE2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      name: "DTF転写",
      features: [
        "質感：薄くて柔らか",
        "色数：フルカラー対応",
        "耐久性：高い",
        "発色：鮮やか",
        "コスト：少量生産向き"
      ],
      image: "https://images.unsplash.com/photo-1693031630177-b897fb9d7154?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3JlZW4lMjBwcmludGluZyUyMHRleHRpbGV8ZW58MXx8fHwxNzYxMzk5NzE2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      name: "刺繍",
      features: [
        "質感：立体的で高級感",
        "色数：複数色対応",
        "耐久性：最高",
        "発色：糸による独特の風合い",
        "コスト：高め"
      ],
      image: "https://images.unsplash.com/photo-1635790073975-ac99496914e3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbWJyb2lkZXJ5JTIwZmFicmljfGVufDF8fHx8MTc2MTM5OTcxNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      name: "ワッペン",
      features: [
        "質感：厚みがあり存在感",
        "色数：複数色刺繍可",
        "耐久性：高い",
        "発色：鮮やか",
        "コスト：中程度"
      ],
      image: "https://images.unsplash.com/photo-1657470036063-c7e49da31393?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbWJyb2lkZXJ5JTIwcGF0Y2glMjBkZXRhaWx8ZW58MXx8fHwxNzYxNDA1MTQyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    }
  ];

  const stitches = [
    {
      name: "本縫い（フラットシーム）",
      features: [
        "用途：基本的な縫製",
        "強度：標準",
        "仕上がり：フラット",
        "特徴：最も一般的"
      ],
      image: "https://images.unsplash.com/photo-1653220266006-27b87f590eaf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZXdpbmclMjBzdGl0Y2hlcyUyMGNsb3NlfGVufDF8fHx8MTc2MTQwNTE0Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      name: "オーバーロック",
      features: [
        "用途：端処理・かがり縫い",
        "強度：高い",
        "仕上がり：伸縮性あり",
        "特徴：ニット生地に最適"
      ],
      image: "https://images.unsplash.com/photo-1653220266006-27b87f590eaf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZXdpbmclMjBzdGl0Y2hlcyUyMGNsb3NlfGVufDF8fHx8MTc2MTQwNTE0Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      name: "チェーンステッチ",
      features: [
        "用途：裾上げ・装飾",
        "強度：中程度",
        "仕上がり：独特の風合い",
        "特徴：ヴィンテージ感"
      ],
      image: "https://images.unsplash.com/photo-1653220266006-27b87f590eaf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZXdpbmclMjBzdGl0Y2hlcyUyMGNsb3NlfGVufDF8fHx8MTc2MTQwNTE0Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      name: "カバーステッチ",
      features: [
        "用途：袖口・裾の補強",
        "強度：非常に高い",
        "仕上がり：伸縮性抜群",
        "特徴：スポーツウェアに使用"
      ],
      image: "https://images.unsplash.com/photo-1653220266006-27b87f590eaf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZXdpbmclMjBzdGl0Y2hlcyUyMGNsb3NlfGVufDF8fHx8MTc2MTQwNTE0Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    }
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[350px] max-h-[85vh] p-0 gap-0">
        <DialogHeader className="px-4 py-3 border-b border-[#EAEAEA]">
          <DialogTitle className="text-[#1A1A1A]">インフォブック</DialogTitle>
          <DialogDescription className="text-sm text-gray-500">製品の詳細情報</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="materials" className="w-full">
          <TabsList className="w-full grid grid-cols-3 rounded-none border-b border-[#EAEAEA]">
            <TabsTrigger value="materials" className="text-xs">素材</TabsTrigger>
            <TabsTrigger value="printing" className="text-xs">加工方法</TabsTrigger>
            <TabsTrigger value="stitches" className="text-xs">縫製</TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[60vh]">
            <TabsContent value="materials" className="p-4 space-y-4 mt-0">
              {materials.map((material, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#EAEAEA] overflow-hidden"
                  style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                >
                  <div className="h-32 overflow-hidden bg-gray-100">
                    <ImageWithFallback
                      src={material.image}
                      alt={material.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 space-y-2">
                    <h4 className="text-[#1A1A1A]">{material.name}</h4>
                    <div className="text-xs text-gray-600 space-y-1">
                      {material.features.map((feature, i) => (
                        <div key={i}>• {feature}</div>
                      ))}
                      <div className="pt-1">
                        <strong>重量:</strong> {material.weight}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="printing" className="p-4 space-y-4 mt-0">
              {printMethods.map((method, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#EAEAEA] overflow-hidden"
                  style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                >
                  <div className="h-32 overflow-hidden bg-gray-100">
                    <ImageWithFallback
                      src={method.image}
                      alt={method.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 space-y-2">
                    <h4 className="text-[#1A1A1A]">{method.name}</h4>
                    <div className="text-xs text-gray-600 space-y-1">
                      {method.features.map((feature, i) => (
                        <div key={i}>• {feature}</div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="stitches" className="p-4 space-y-4 mt-0">
              {stitches.map((stitch, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#EAEAEA] overflow-hidden"
                  style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                >
                  <div className="h-32 overflow-hidden bg-gray-100">
                    <ImageWithFallback
                      src={stitch.image}
                      alt={stitch.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 space-y-2">
                    <h4 className="text-[#1A1A1A]">{stitch.name}</h4>
                    <div className="text-xs text-gray-600 space-y-1">
                      {stitch.features.map((feature, i) => (
                        <div key={i}>• {feature}</div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}