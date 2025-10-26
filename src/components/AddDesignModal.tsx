import { Upload, Image as ImageIcon, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "./ui/sheet";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { useState } from "react";
import { ProcessingConfigModal } from "./ProcessingConfigModal";
import { toast } from "sonner@2.0.3";

export type ProcessingMethod = "print" | "embroidery" | "patch";

export interface DesignLayer {
  id: string;
  image: string;
  processingMethod: ProcessingMethod;
  processingConfig: any;
  position: { x: number; y: number };
  size: { width: number; height: number };
  hasBackgroundRemoval?: boolean;
}

interface AddDesignModalProps {
  open: boolean;
  onClose: () => void;
  onAddDesign: (design: DesignLayer, referencePhoto?: string) => void;
}

export function AddDesignModal({ open, onClose, onAddDesign }: AddDesignModalProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [removeBackground, setRemoveBackground] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showProcessingConfig, setShowProcessingConfig] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<ProcessingMethod | null>(null);
  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  const [showReferenceSection, setShowReferenceSection] = useState(false);
  const [selectedReferencePhoto, setSelectedReferencePhoto] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const imageData = event.target?.result as string;
        setSelectedImage(imageData);
        
        // Simulate background removal processing
        if (removeBackground) {
          setIsProcessing(true);
          toast.loading("背景を透過中...");
          
          // Simulate processing delay
          await new Promise(resolve => setTimeout(resolve, 1500));
          
          toast.dismiss();
          toast.success("背景を透過しました");
          setIsProcessing(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageData = event.target?.result as string;
        setReferenceImages([...referenceImages, imageData]);
        toast.success("参考デザインを追加しました");
      };
      reader.readAsDataURL(file);
    }
  };

  const removeReferenceImage = (index: number) => {
    setReferenceImages(referenceImages.filter((_, i) => i !== index));
  };

  const handleSelectMethod = (method: ProcessingMethod) => {
    setSelectedMethod(method);
    setShowProcessingConfig(true);
  };

  const handleConfigComplete = (config: any) => {
    if (selectedImage && selectedMethod) {
      const newDesign: DesignLayer = {
        id: `design-${Date.now()}`,
        image: selectedImage,
        processingMethod: selectedMethod,
        processingConfig: config,
        position: { x: 50, y: 50 },
        size: { width: 150, height: 150 },
        hasBackgroundRemoval: removeBackground
      };
      onAddDesign(newDesign, selectedReferencePhoto);
      
      // Reset state
      setSelectedImage(null);
      setSelectedMethod(null);
      setShowProcessingConfig(false);
      setRemoveBackground(true);
      onClose();
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setRemoveBackground(true);
  };

  const processingMethods = [
    { id: "print", label: "プリント", description: "シルクスクリーン、DTFなど" },
    { id: "embroidery", label: "刺繍", description: "糸で縫い付ける" },
    { id: "patch", label: "ワッペン", description: "パッチを縫い付け/貼り付け" }
  ];

  return (
    <>
      <Sheet open={open && !showProcessingConfig} onOpenChange={onClose}>
        <SheetContent side="bottom" className="h-[60vh] rounded-t-xl p-0">
          <SheetHeader className="px-4 py-3 border-b border-[#EAEAEA]">
            <SheetTitle className="text-[#1A1A1A]">画像をアップロード</SheetTitle>
            <SheetDescription>
              デザインを追加して加工方法を選択できます
            </SheetDescription>
          </SheetHeader>

          <div className="p-4 space-y-4 overflow-y-auto h-[calc(60vh-60px)]">
            {!selectedImage ? (
              <>
                {/* Background Removal Toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl border border-[#EAEAEA] bg-white">
                  <div className="flex-1">
                    <div className="text-sm text-[#1A1A1A]">背景を透過</div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      自動的に背景を削除します
                    </div>
                  </div>
                  <Switch
                    checked={removeBackground}
                    onCheckedChange={setRemoveBackground}
                  />
                </div>

                {/* Image Upload */}
                <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-[#EAEAEA] rounded-xl hover:border-[#FF5A5F] transition-colors cursor-pointer bg-gray-50">
                  <Upload className="w-12 h-12 text-gray-400 mb-2" />
                  <span className="text-sm text-[#1A1A1A]">画像を選択</span>
                  <span className="text-xs text-gray-400 mt-1">PNG, JPG, SVG</span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={isProcessing}
                  />
                </label>

                {/* Reference Designs Section */}
                <div className="space-y-2">
                  <button
                    onClick={() => setShowReferenceSection(!showReferenceSection)}
                    className="flex items-center justify-between w-full p-3 rounded-xl border border-[#EAEAEA] hover:border-[#FF5A5F] transition-colors"
                  >
                    <div className="text-left">
                      <div className="text-sm text-[#1A1A1A]">参考画像を追加</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {selectedReferencePhoto ? "参考画像が選択されています" : "キャンバスの右上に表示されます"}
                      </div>
                    </div>
                    <ImageIcon className="w-5 h-5 text-[#FF5A5F]" />
                  </button>

                  {showReferenceSection && (
                    <div className="space-y-2">
                      <label className="flex items-center justify-center w-full h-24 border-2 border-dashed border-[#EAEAEA] rounded-xl hover:border-[#FF5A5F] transition-colors cursor-pointer bg-gray-50">
                        <div className="text-center">
                          <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-1" />
                          <span className="text-xs text-gray-600">参考画像を追加</span>
                        </div>
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                const imageData = event.target?.result as string;
                                setSelectedReferencePhoto(imageData);
                                toast.success("参考画像を追加しました");
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>

                      {/* Reference Photo Preview */}
                      {selectedReferencePhoto && (
                        <div className="relative">
                          <img
                            src={selectedReferencePhoto}
                            alt="参考画像"
                            className="w-full h-32 rounded-lg object-cover border border-[#EAEAEA]"
                          />
                          <button
                            onClick={() => setSelectedReferencePhoto(null)}
                            className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
                          >
                            <X className="w-4 h-4 text-white" />
                          </button>
                          <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/70 text-white text-xs rounded">
                            参考画像
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            ) : (
              // Processing Method Selection
              <div className="space-y-4">
                {/* Preview */}
                <div className="w-full h-32 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center relative">
                  <img
                    src={selectedImage}
                    alt="Uploaded design"
                    className="max-w-full max-h-full object-contain"
                  />
                  {removeBackground && (
                    <div className="absolute top-2 right-2 px-2 py-1 bg-[#FF5A5F] text-white text-xs rounded">
                      背景透過済
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm text-[#1A1A1A]">加工方法を選択</h4>
                  {processingMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => handleSelectMethod(method.id as ProcessingMethod)}
                      className="w-full p-3 rounded-xl border border-[#EAEAEA] hover:border-[#FF5A5F] transition-colors text-left"
                      style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                    >
                      <div className="text-[#1A1A1A]">{method.label}</div>
                      <div className="text-xs text-gray-500 mt-1">{method.description}</div>
                    </button>
                  ))}
                </div>

                <Button
                  variant="outline"
                  onClick={handleReset}
                  className="w-full"
                >
                  別の画像を選択
                </Button>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {selectedMethod && (
        <ProcessingConfigModal
          open={showProcessingConfig}
          onClose={() => {
            setShowProcessingConfig(false);
            setSelectedMethod(null);
          }}
          method={selectedMethod}
          onComplete={handleConfigComplete}
        />
      )}
    </>
  );
}