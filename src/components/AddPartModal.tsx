import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export interface PartLayer {
  id: string;
  type: string;
  name: string;
  color: string;
  material: string;
  position: { x: number; y: number };
  rotation: number;
  scale: number;
}

interface AddPartModalProps {
  open: boolean;
  onClose: () => void;
  onAddPart: (part: PartLayer) => void;
}

export function AddPartModal({ open, onClose, onAddPart }: AddPartModalProps) {
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [color, setColor] = useState("#000000");
  const [material, setMaterial] = useState("");

  const [parts, setParts] = useState(
    [
      {
        id: "zipper",
        name: "ジッパー",
        image: "https://images.unsplash.com/photo-1727516684797-d042ca80cc58?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx6aXBwZXIlMjBjbG9zZSUyMHVwfGVufDF8fHx8MTc2MTMyODc2NHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
        materials: ["プラスチック", "金属", "コイル"]
      },
      {
        id: "pocket",
        name: "ポケット",
        image: "https://images.unsplash.com/photo-1638598123995-03ad0e68011e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwb2NrZXQlMjBkZXRhaWwlMjBjbG90aGluZ3xlbnwxfHx8fDE3NjE0MDUxNDF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
        materials: ["同素材", "コーデュラ", "デニム", "キャンバス"]
      },
      {
        id: "rib",
        name: "リブ",
        image: "https://images.unsplash.com/photo-1612744204774-5d0573587ee1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZXh0aWxlJTIwZmFicmklMjB0ZXh0dXJlfGVufDF8fHx8MTc2MTQwNTE0MXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
        materials: ["1x1リブ", "2x2リブ", "テレコリブ"]
      },
      {
        id: "hood",
        name: "フード",
        image: "https://images.unsplash.com/photo-1663573688938-2b3e7ea2ab33?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob29kaWUlMjBtb2NrdXAlMjB3aGl0ZXxlbnwxfHx8fDE3NjEzOTk3MTV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
        materials: ["同素材", "裏起毛", "ボア"]
      },
      {
        id: "tag",
        name: "タグ",
        image: "https://images.unsplash.com/photo-1675239514439-1c128b0cffcd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbG90aGluZyUyMHRhZyUyMGxhYmVsfGVufDF8fHx8MTc2MTM5OTcxN3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
        materials: ["織りタグ", "プリントタグ", "レザータグ"]
      }
    ]
  );

  // Supabase: パーツ一覧取得
  useEffect(() => {
    // 修正: 環境変数の検証は lib/supabase.ts に集約済み。
    // ここではクライアントが未初期化(null)でないことのみ確認する。
    if (!supabase) return;
    const client = supabase!; // 非nullを明示（上のガードで保証済み）
    const load = async () => {
      const { data, error } = await client
        .from("parts")
        .select("id,name,image,materials,order")
        .order("order", { ascending: true });
      if (!error && data) {
        setParts(
          (data as any[]).map((p) => ({
            id: p.id,
            name: p.name,
            image: p.image ?? "",
            materials: Array.isArray(p.materials)
              ? p.materials
              : typeof p.materials === "string"
              ? p.materials.split(",").map((s: string) => s.trim()).filter(Boolean)
              : []
          }))
        );
      }
    };
    load();
  }, []);

  const handleAddPart = () => {
    if (selectedPart) {
      const part = parts.find((p) => p.id === selectedPart);
      if (part) {
        const newPart: PartLayer = {
          id: `part-${Date.now()}`,
          type: selectedPart,
          name: part.name,
          color,
          material,
          position: { x: 100, y: 100 },
          rotation: 0,
          scale: 1
        };
        onAddPart(newPart);
        setSelectedPart(null);
        setColor("#000000");
        setMaterial("");
        onClose();
      }
    }
  };

  const selectedPartData = parts.find((p) => p.id === selectedPart);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[350px] max-h-[80vh] p-0 gap-0">
        <DialogHeader className="px-4 py-3 border-b border-[#EAEAEA]">
          <DialogTitle className="text-[#1A1A1A]">パーツを追加</DialogTitle>
          <DialogDescription className="sr-only">
            モックアップに追加するパーツを選択してください
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto p-4 space-y-4">
          {!selectedPart ? (
            // Part Selection
            <div className="grid grid-cols-2 gap-3">
              {parts.map((part) => (
                <button
                  key={part.id}
                  onClick={() => setSelectedPart(part.id)}
                  className="flex flex-col gap-2 p-3 rounded-xl border border-[#EAEAEA] hover:border-[#FF5A5F] transition-colors"
                  style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                >
                  <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                    <ImageWithFallback
                      src={part.image}
                      alt={part.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-sm text-[#1A1A1A]">{part.name}</span>
                </button>
              ))}
            </div>
          ) : (
            // Part Configuration
            <div className="space-y-4">
              <button
                onClick={() => setSelectedPart(null)}
                className="text-sm text-[#FF5A5F]"
              >
                ← パーツ選択に戻る
              </button>

              <div className="p-3 rounded-lg bg-gray-50 border border-[#EAEAEA]">
                <div className="text-[#1A1A1A] mb-1">{selectedPartData?.name}</div>
              </div>

              <div className="space-y-2">
                <Label>カラー</Label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-12 h-12 rounded-lg border border-[#EAEAEA] cursor-pointer"
                  />
                  <span className="text-sm text-gray-600">{color}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>素材</Label>
                <Select onValueChange={setMaterial}>
                  <SelectTrigger>
                    <SelectValue placeholder="素材を選択" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedPartData?.materials.map((mat) => (
                      <SelectItem key={mat} value={mat}>
                        {mat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleAddPart}
                disabled={!material}
                className="w-full bg-[#FF5A5F] hover:bg-[#FF5A5F]/90 text-white"
              >
                パーツを追加
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}