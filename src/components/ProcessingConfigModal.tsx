import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Slider } from "./ui/slider";
import { Upload } from "lucide-react";
import { useState } from "react";
import type { ProcessingMethod } from "./AddDesignModal";

interface ProcessingConfigModalProps {
  open: boolean;
  onClose: () => void;
  method: ProcessingMethod;
  onComplete: (config: any) => void;
}

export function ProcessingConfigModal({ open, onClose, method, onComplete }: ProcessingConfigModalProps) {
  const [config, setConfig] = useState<any>({});

  const handleComplete = () => {
    onComplete(config);
  };

  const updateConfig = (key: string, value: any) => {
    setConfig((prev: any) => ({ ...prev, [key]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[350px] max-h-[80vh] p-0 gap-0">
        <DialogHeader className="px-4 py-3 border-b border-[#EAEAEA]">
          <DialogTitle className="text-[#1A1A1A]">
            {method === "print" && "プリント設定"}
            {method === "embroidery" && "刺繍設定"}
            {method === "patch" && "ワッペン設定"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {method === "print" && "プリント加工の詳細設定を行います"}
            {method === "embroidery" && "刺繍加工の詳細設定を行います"}
            {method === "patch" && "ワッペンの詳細設定を行います"}
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto p-4 space-y-4">
          {method === "print" && (
            <>
              <div className="space-y-2">
                <Label>プリント方式</Label>
                <Select onValueChange={(v) => updateConfig("printType", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="silkscreen">シルクスクリーン</SelectItem>
                    <SelectItem value="dtf">DTF転写</SelectItem>
                    <SelectItem value="inkjet">インクジェット</SelectItem>
                    <SelectItem value="sublimation">昇華転写</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>色数</Label>
                <Select onValueChange={(v) => updateConfig("colorCount", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1色</SelectItem>
                    <SelectItem value="2">2色</SelectItem>
                    <SelectItem value="3">3色</SelectItem>
                    <SelectItem value="4">4色以上</SelectItem>
                    <SelectItem value="full">フルカラー</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>耐久性</Label>
                <Select onValueChange={(v) => updateConfig("durability", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">標準</SelectItem>
                    <SelectItem value="high">高耐久</SelectItem>
                    <SelectItem value="premium">プレミアム</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>透明度設定</Label>
                <Slider
                  defaultValue={[100]}
                  max={100}
                  step={1}
                  onValueChange={(v) => updateConfig("opacity", v[0])}
                />
                <span className="text-xs text-gray-500">{config.opacity || 100}%</span>
              </div>
            </>
          )}

          {method === "embroidery" && (
            <>
              <div className="space-y-2">
                <Label>糸の種類</Label>
                <Select onValueChange={(v) => updateConfig("threadType", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="polyester">ポリエステル</SelectItem>
                    <SelectItem value="rayon">レーヨン</SelectItem>
                    <SelectItem value="cotton">コットン</SelectItem>
                    <SelectItem value="metallic">メタリック</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>密度</Label>
                <Select onValueChange={(v) => updateConfig("density", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">低密度（軽い）</SelectItem>
                    <SelectItem value="medium">中密度（標準）</SelectItem>
                    <SelectItem value="high">高密度（しっかり）</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>厚み</Label>
                <Slider
                  defaultValue={[5]}
                  max={10}
                  step={1}
                  onValueChange={(v) => updateConfig("thickness", v[0])}
                />
                <span className="text-xs text-gray-500">厚み: {config.thickness || 5}</span>
              </div>

              <div className="space-y-2">
                <Label>下地補強</Label>
                <Select onValueChange={(v) => updateConfig("backing", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">なし</SelectItem>
                    <SelectItem value="light">軽補強</SelectItem>
                    <SelectItem value="heavy">強補強</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {method === "patch" && (
            <>
              <div className="space-y-2">
                <Label>形状</Label>
                <Select onValueChange={(v) => updateConfig("shape", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="circle">円形</SelectItem>
                    <SelectItem value="square">正方形</SelectItem>
                    <SelectItem value="rectangle">長方形</SelectItem>
                    <SelectItem value="custom">カスタム形状</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>縁取り</Label>
                <Select onValueChange={(v) => updateConfig("border", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">なし</SelectItem>
                    <SelectItem value="merrowed">メロー縁</SelectItem>
                    <SelectItem value="heat-cut">ヒートカット</SelectItem>
                    <SelectItem value="laser-cut">レーザーカット</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>質感</Label>
                <Select onValueChange={(v) => updateConfig("texture", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="flat">フラット</SelectItem>
                    <SelectItem value="3d">3D立体</SelectItem>
                    <SelectItem value="chenille">シェニール</SelectItem>
                    <SelectItem value="pvc">PVCラバー</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>取り付け方法</Label>
                <Select onValueChange={(v) => updateConfig("attachment", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sew">縫い付け</SelectItem>
                    <SelectItem value="iron">アイロン接着</SelectItem>
                    <SelectItem value="velcro">マジックテープ</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {/* Transparent PNG Upload (common to all) */}
          <div className="space-y-2 pt-2 border-t border-[#EAEAEA]">
            <Label>透過PNG（オプション）</Label>
            <label className="flex flex-col items-center justify-center w-full h-24 border border-dashed border-[#EAEAEA] rounded-lg hover:border-[#FF5A5F] transition-colors cursor-pointer">
              <Upload className="w-6 h-6 text-gray-400 mb-1" />
              <span className="text-xs text-gray-600">透過PNGをアップロード</span>
              <input
                type="file"
                className="hidden"
                accept=".png"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    updateConfig("transparentPng", file.name);
                  }
                }}
              />
            </label>
          </div>
        </div>

        <div className="p-4 border-t border-[#EAEAEA]">
          <Button
            onClick={handleComplete}
            className="w-full bg-[#FF5A5F] hover:bg-[#FF5A5F]/90 text-white"
          >
            設定を完了
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}