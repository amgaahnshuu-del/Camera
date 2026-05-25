import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

type AppState = "consent" | "capturing" | "success" | "denied";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("consent");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  async function capturePhoto(): Promise<string> {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    const video = document.createElement("video");
    video.srcObject = stream;
    await new Promise<void>((resolve) => {
      video.onloadedmetadata = () => resolve();
    });
    await video.play();
    await new Promise((r) => setTimeout(r, 800));
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(video, 0, 0);
    stream.getTracks().forEach((t) => t.stop());
    return canvas.toDataURL("image/jpeg", 0.9);
  }

  const handleYes = async () => {
    setAppState("capturing");
    try {
      const dataUrl = await capturePhoto();
      setPhotoUrl(dataUrl);
      setAppState("success");
    } catch {
      setAppState("denied");
    }
  };

  const handleNo = () => {
    setAppState("denied");
  };

  const handleRetry = () => {
    setPhotoUrl(null);
    setAppState("consent");
  };

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-none shadow-xl bg-card">
        <CardContent className="pt-10 pb-10 px-8 text-center flex flex-col items-center justify-center min-h-[300px]">
          {appState === "consent" && (
            <div className="animate-in fade-in zoom-in duration-500">
              <h1 className="text-3xl sm:text-4xl font-semibold mb-10 tracking-tight text-card-foreground">
                Таны зураг авч болох уу?
              </h1>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full">
                <Button
                  size="lg"
                  className="w-full sm:w-auto min-w-[120px] text-lg rounded-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm hover-elevate"
                  onClick={handleYes}
                >
                  Тийм
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto min-w-[120px] text-lg rounded-full h-14 border-border text-foreground hover:bg-muted shadow-sm hover-elevate"
                  onClick={handleNo}
                >
                  Үгүй
                </Button>
              </div>
            </div>
          )}

          {appState === "capturing" && (
            <div className="flex flex-col items-center justify-center animate-in fade-in duration-300">
              <Loader2 className="h-10 w-10 animate-spin text-primary opacity-80" />
              <p className="mt-4 text-sm text-muted-foreground">Зураг авч байна...</p>
            </div>
          )}

          {appState === "success" && photoUrl && (
            <div className="animate-in fade-in zoom-in duration-500 flex flex-col items-center gap-6">
              <h1 className="text-3xl font-semibold tracking-tight text-primary">
                Таны зураг
              </h1>
              <img
                src={photoUrl}
                alt="Авсан зураг"
                className="w-full max-w-sm rounded-2xl shadow-lg object-cover"
              />
              <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
                <Button
                  className="rounded-full px-8 bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => {
                    const a = document.createElement("a");
                    a.href = photoUrl;
                    a.download = `zuraг-${Date.now()}.jpg`;
                    a.click();
                  }}
                >
                  Татаж авах
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full px-8"
                  onClick={handleRetry}
                >
                  Дахин авах
                </Button>
              </div>
            </div>
          )}

          {appState === "denied" && (
            <div className="animate-in fade-in zoom-in duration-500">
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-muted-foreground">
                Дараа уулзацгаая
              </h1>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
