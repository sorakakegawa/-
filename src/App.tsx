import { MainCanvas } from "./components/MainCanvas";
import { Toaster } from "./components/ui/sonner";

export default function App() {
  return (
    <>
      <div className="min-h-screen bg-[#F5F5F7] flex items-center justify-center">
        <MainCanvas />
      </div>
      <Toaster position="top-center" />
    </>
  );
}
