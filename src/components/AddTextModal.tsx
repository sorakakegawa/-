import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Slider } from "./ui/slider";
import { AlignLeft, AlignCenter, AlignRight } from "lucide-react";
import { useState } from "react";

export interface TextLayer {
  id: string;
  text: string;
  font: string;
  size: number;
  color: string;
  alignment: "left" | "center" | "right";
  position: { x: number; y: number };
}

interface AddTextModalProps {
  open: boolean;
  onClose: () => void;
  onAddText: (text: TextLayer) => void;
}

export function AddTextModal({ open, onClose, onAddText }: AddTextModalProps) {
  const [text, setText] = useState("");
  const [font, setFont] = useState("Noto Sans JP");
  const [size, setSize] = useState(24);
  const [color, setColor] = useState("#000000");
  const [alignment, setAlignment] = useState<"left" | "center" | "right">("left");

  // 100+ fonts - popular Japanese and Latin fonts
  const fonts = [
    "Noto Sans JP",
    "Noto Serif JP",
    "M PLUS Rounded 1c",
    "Kosugi Maru",
    "Sawarabi Gothic",
    "Sawarabi Mincho",
    "Zen Kaku Gothic New",
    "Zen Maru Gothic",
    "Arial",
    "Helvetica",
    "Times New Roman",
    "Georgia",
    "Courier New",
    "Verdana",
    "Comic Sans MS",
    "Impact",
    "Trebuchet MS",
    "Arial Black",
    "Palatino",
    "Garamond",
    "Bookman",
    "Avant Garde",
    "Futura",
    "Century Gothic",
    "Franklin Gothic",
    "Gill Sans",
    "Rockwell",
    "Baskerville",
    "Bodoni",
    "Didot",
    "American Typewriter",
    "Andale Mono",
    "Brush Script MT",
    "Copperplate",
    "Papyrus",
    "Monaco",
    "Lucida Console",
    "Lucida Sans",
    "Optima",
    "Candara",
    "Calibri",
    "Cambria",
    "Consolas",
    "Constantia",
    "Corbel",
    "Open Sans",
    "Roboto",
    "Lato",
    "Montserrat",
    "Oswald",
    "Raleway",
    "PT Sans",
    "Source Sans Pro",
    "Slabo 27px",
    "Merriweather",
    "Ubuntu",
    "Playfair Display",
    "Poppins",
    "Nunito",
    "Mukta",
    "Rubik",
    "Work Sans",
    "Karla",
    "Inter",
    "Crimson Text",
    "Inconsolata",
    "Dancing Script",
    "Pacifico",
    "Lobster",
    "Bebas Neue",
    "Anton",
    "Righteous",
    "Permanent Marker",
    "Indie Flower",
    "Shadows Into Light",
    "Amatic SC",
    "Satisfy",
    "Architects Daughter",
    "Kaushan Script",
    "Courgette",
    "Great Vibes",
    "Allura",
    "Pinyon Script",
    "Cookie",
    "Sacramento",
    "Alex Brush",
    "Tangerine",
    "Yellowtail",
    "Fredoka One",
    "Patua One",
    "Passion One",
    "Alfa Slab One",
    "Bungee",
    "Bangers",
    "Russo One",
    "Sigmar One",
    "Monoton",
    "Creepster",
    "Eater",
    "Special Elite",
    "VT323",
    "Press Start 2P",
    "Orbitron",
    "Audiowide",
    "Black Ops One"
  ];

  const handleAddText = () => {
    if (text.trim()) {
      const newText: TextLayer = {
        id: `text-${Date.now()}`,
        text,
        font,
        size,
        color,
        alignment,
        position: { x: 120, y: 150 }
      };
      onAddText(newText);
      setText("");
      setFont("Noto Sans JP");
      setSize(24);
      setColor("#000000");
      setAlignment("left");
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[350px] max-h-[80vh] p-0 gap-0">
        <DialogHeader className="px-4 py-3 border-b border-[#EAEAEA]">
          <DialogTitle className="text-[#1A1A1A]">テキストを追加</DialogTitle>
          <DialogDescription className="text-sm text-gray-500">新しいテキストレイヤーを追加します。</DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto p-4 space-y-4">
          <div className="space-y-2">
            <Label>テキスト</Label>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="テキストを入力..."
              className="min-h-[80px]"
            />
          </div>

          <div className="space-y-2">
            <Label>フォント</Label>
            <Select value={font} onValueChange={setFont}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-[200px]">
                {fonts.map((f) => (
                  <SelectItem key={f} value={f} style={{ fontFamily: f }}>
                    {f}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>プレビュー</Label>
            <div
              className="p-4 rounded-lg bg-gray-50 border border-[#EAEAEA] min-h-[60px] flex items-center justify-center"
              style={{
                fontFamily: font,
                fontSize: `${size}px`,
                color: color,
                textAlign: alignment
              }}
            >
              {text || "プレビュー"}
            </div>
          </div>

          <div className="space-y-2">
            <Label>サイズ: {size}px</Label>
            <Slider
              value={[size]}
              onValueChange={(v) => setSize(v[0])}
              min={12}
              max={72}
              step={1}
            />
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
            <Label>配置</Label>
            <div className="flex gap-2">
              <Button
                variant={alignment === "left" ? "default" : "outline"}
                size="sm"
                onClick={() => setAlignment("left")}
                className={alignment === "left" ? "bg-[#FF5A5F] hover:bg-[#FF5A5F]/90" : ""}
              >
                <AlignLeft className="w-4 h-4" />
              </Button>
              <Button
                variant={alignment === "center" ? "default" : "outline"}
                size="sm"
                onClick={() => setAlignment("center")}
                className={alignment === "center" ? "bg-[#FF5A5F] hover:bg-[#FF5A5F]/90" : ""}
              >
                <AlignCenter className="w-4 h-4" />
              </Button>
              <Button
                variant={alignment === "right" ? "default" : "outline"}
                size="sm"
                onClick={() => setAlignment("right")}
                className={alignment === "right" ? "bg-[#FF5A5F] hover:bg-[#FF5A5F]/90" : ""}
              >
                <AlignRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-[#EAEAEA]">
          <Button
            onClick={handleAddText}
            disabled={!text.trim()}
            className="w-full bg-[#FF5A5F] hover:bg-[#FF5A5F]/90 text-white"
          >
            テキストを追加
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}