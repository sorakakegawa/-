import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "./ui/sheet";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

// モックアップ画像のURL - 空白（後から追加予定）
const placeholderImage = "";

interface MockupOption {
  id: string;
  name: string;
  category: string;
  image: string;
  imageFront: string;
  imageBack: string;
  views?: string[]; // front, back, side etc.
}

interface AddMockupModalProps {
  open: boolean;
  onClose: () => void;
  onSelectMockup: (mockup: MockupOption) => void;
}

export function AddMockupModal({ open, onClose, onSelectMockup }: AddMockupModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const [categories, setCategories] = useState<{ id: string; label: string; image: string }[]>([
    { id: "tshirt", label: "Tシャツ", image: placeholderImage },
    { id: "sweatshirt", label: "トレーナー", image: placeholderImage },
    { id: "hoodie", label: "パーカー", image: placeholderImage },
    { id: "jacket", label: "ジャケット", image: placeholderImage },
    { id: "bottoms", label: "ボトムス", image: placeholderImage },
    { id: "bag", label: "バッグ", image: placeholderImage },
    { id: "cap", label: "帽子", image: placeholderImage }
  ]);

  // Supabaseから取得したモックアップ一覧
  const [mockups, setMockups] = useState<MockupOption[]>([]);

  // Sweatshirt mockups based on the provided image
  const mockupsByCategory: Record<string, MockupOption[]> = {
    sweatshirt: [
      {
        id: "sweatshirt-crew-basic",
        name: "クルーネック（基本）",
        category: "sweatshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "sweatshirt-crew-ribbed",
        name: "クルーネック（リブ付き）",
        category: "sweatshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "sweatshirt-crew-vintage",
        name: "クルーネック（ヴィンテージ）",
        category: "sweatshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "sweatshirt-crew-oversize",
        name: "クルーネック（オーバーサイズ）",
        category: "sweatshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "sweatshirt-raglan",
        name: "ラグランスリーブ",
        category: "sweatshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "sweatshirt-mock-neck",
        name: "モックネック",
        category: "sweatshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "sweatshirt-crew-pocket",
        name: "クルーネック（ポケット付き）",
        category: "sweatshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "sweatshirt-half-zip",
        name: "ハーフジップ",
        category: "sweatshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "sweatshirt-crew-contrast",
        name: "クルーネック（コントラスト）",
        category: "sweatshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "sweatshirt-distressed",
        name: "ダメージ加工",
        category: "sweatshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      }
    ],
    tshirt: [
      {
        id: "tshirt-basic-crew",
        name: "ベーシッククルーネック",
        category: "tshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "tshirt-v-neck",
        name: "Vネック",
        category: "tshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "tshirt-pocket",
        name: "ポケットTシャツ",
        category: "tshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "tshirt-long-sleeve",
        name: "ロングスリーブ",
        category: "tshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "tshirt-raglan",
        name: "ラグラン",
        category: "tshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "tshirt-oversize",
        name: "オーバーサイズ",
        category: "tshirt",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      }
    ],
    hoodie: [
      {
        id: "hoodie-pullover",
        name: "プルオーバー",
        category: "hoodie",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "hoodie-zip",
        name: "ジップアップ",
        category: "hoodie",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "hoodie-half-zip",
        name: "ハーフジップ",
        category: "hoodie",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "hoodie-oversized",
        name: "オーバーサイズ",
        category: "hoodie",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "hoodie-cropped",
        name: "クロップド",
        category: "hoodie",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      }
    ],
    bottoms: [
      {
        id: "pants-sweat",
        name: "スウェットパンツ",
        category: "bottoms",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "pants-jogger",
        name: "ジョガーパンツ",
        category: "bottoms",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "pants-cargo",
        name: "カーゴパンツ",
        category: "bottoms",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "shorts-sweat",
        name: "スウェットショーツ",
        category: "bottoms",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      }
    ],
    jacket: [
      {
        id: "jacket-coach",
        name: "コーチジャケット",
        category: "jacket",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "jacket-bomber",
        name: "ボンバージャケット",
        category: "jacket",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "jacket-track",
        name: "トラックジャケット",
        category: "jacket",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "jacket-windbreaker",
        name: "ウィンドブレーカー",
        category: "jacket",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      }
    ],
    bag: [
      {
        id: "bag-tote",
        name: "トートバッグ",
        category: "bag",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "bag-backpack",
        name: "バックパック",
        category: "bag",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "bag-shoulder",
        name: "ショルダーバッグ",
        category: "bag",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      },
      {
        id: "bag-drawstring",
        name: "巾着バッグ",
        category: "bag",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "back"]
      }
    ],
    cap: [
      {
        id: "cap-baseball",
        name: "ベースボールキャップ",
        category: "cap",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "side"]
      },
      {
        id: "cap-snapback",
        name: "スナップバック",
        category: "cap",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "side"]
      },
      {
        id: "cap-bucket",
        name: "バケットハット",
        category: "cap",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front", "side"]
      },
      {
        id: "cap-beanie",
        name: "ビーニー",
        category: "cap",
        image: placeholderImage,
        imageFront: placeholderImage,
        imageBack: placeholderImage,
        views: ["front"]
      }
    ]
  };

  // Supabase: カテゴリー取得
  useEffect(() => {
    // 修正: 環境変数の検証は lib/supabase.ts に集約。
    // ここではクライアントが未初期化(null)でないことのみ確認する。
    if (!supabase) return;
    const client = supabase!; // 非nullが保証されているため明示
    const load = async () => {
      console.log("🔍 Fetching categories from Supabase...");
      const { data, error } = await client
        .from("mockup_categories")
        .select("id,name,image,order")
        .order("order", { ascending: true });
      
      console.log("📊 Supabase response:", { data, error });
      
      if (!error && data) {
        const processedCategories = (data as any[]).map((c) => ({
          id: c.id?.toString?.() ?? c.id,
          label: c.name ?? "",
          image: c.image ?? placeholderImage,
        }));
        console.log("✅ Processed categories:", processedCategories);
        setCategories(processedCategories);
      } else if (error) {
        console.error("❌ Supabase error:", error);
      }
    };
    load();
  }, []);

  // Supabase: モックアップ取得（選択されたカテゴリー）
  useEffect(() => {
    // 修正: こちらもsupabase存在チェックのみ。
    if (!selectedCategory || !supabase) return;
    const client = supabase!; // 非nullが保証されているため明示
    const load = async () => {
      const { data, error } = await client
        .from("mockups")
        .select("id,name,image,imageFront,imageBack,views,category_id,order")
        .eq("category_id", selectedCategory)
        .order("order", { ascending: true });
      if (!error && data) {
        setMockups(
          (data as any[]).map((m) => ({
            id: m.id?.toString?.() ?? m.id,
            name: m.name ?? "",
            category: m.category ?? m.category_id ?? selectedCategory,
            image: m.image ?? m.imageFront ?? placeholderImage,
            imageFront: m.imageFront ?? placeholderImage,
            imageBack: m.imageBack ?? placeholderImage,
            views: Array.isArray(m.views) ? m.views : ["front"],
          }))
        );
      }
    };
    load();
  }, [selectedCategory]);

  const handleSelectMockup = (mockup: MockupOption) => {
    onSelectMockup(mockup);
    setSelectedCategory(null);
    onClose();
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl p-0">
        {/* カテゴリ未選択時のみヘッダを表示（選択後は上部余白ゼロ） */}
        {!selectedCategory && (
          <SheetHeader className="px-4 py-4 border-b border-[#EAEAEA]">
            <SheetTitle className="text-[#1A1A1A] text-base">
              カテゴリーを選択
            </SheetTitle>
            <SheetDescription className="text-sm">
              デザインするアイテムのカテゴリーを選択してください
            </SheetDescription>
          </SheetHeader>
        )}

        {/* ヘッダ有無に応じて柔軟に高さを配分 */}
        <div className="flex flex-col h-full">
          <div className="flex-1 overflow-y-auto">
            {!selectedCategory ? (
              // Category Selection - 2 Column Grid
              <div className="p-4">
                <div className="grid grid-cols-2 gap-3">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className="flex flex-col gap-2 p-3 rounded-xl border-2 border-[#EAEAEA] active:scale-105 active:border-[#FF5A5F] transition-all bg-white"
                      style={{ 
                        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                        minHeight: "160px"
                      }}
                    >
                      {/* Square Image - 1:1 aspect ratio */}
                      <div className="w-full aspect-square rounded-lg overflow-hidden white-bg flex items-center justify-center">
                        <ImageWithFallback
                          src={category.image}
                          alt={category.label}
                          className="w-full h-full object-contain p-3"
                        />
                      </div>
                      
                      {/* Category Label */}
                      <div className="text-sm text-[#1A1A1A] text-center">{category.label}</div>
                      
                      {/* Mockup Count */}
                      <div className="text-xs text-gray-400 text-center">
                        {mockups.length && selectedCategory === category.id ? mockups.length : (mockupsByCategory[category.id]?.length || 0)}種類
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              // Mockup Selection - 2 Column Grid
              <div className="px-4 pt-0 pb-4 space-y-3">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="text-sm text-[#FF5A5F] active:underline mb-2 flex items-center gap-1 p-2"
                  style={{ minHeight: "44px" }}
                >
                  ← カテゴリーに戻る
                </button>
                
                <div className="grid grid-cols-2 gap-3">
                  {(mockups.length ? mockups : (mockupsByCategory[selectedCategory] || [])).map((mockup) => (
                    <button
                      key={mockup.id}
                      onClick={() => handleSelectMockup(mockup)}
                      className="flex flex-col gap-2 p-3 rounded-xl border border-[#EAEAEA] active:border-[#FF5A5F] transition-colors bg-white"
                      style={{ 
                        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                        minHeight: "140px"
                      }}
                    >
                      <div className="w-full aspect-square rounded-lg overflow-hidden white-bg flex items-center justify-center">
                        <ImageWithFallback
                          src={mockup.image}
                          alt={mockup.name}
                          className="w-full h-full object-contain p-2"
                        />
                      </div>
                      <div className="text-xs text-[#1A1A1A] text-left">{mockup.name}</div>
                      {mockup.views && (
                        <div className="text-xs text-gray-400 text-left">
                          {mockup.views.join(" / ")}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Fixed Bottom Confirm Button - Only show when mockup selected */}
          {selectedCategory && (
            <div className="p-4 border-t border-[#EAEAEA]">
              <div className="text-xs text-gray-500 mb-2 text-center">
                モックアップをタップして選択
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}