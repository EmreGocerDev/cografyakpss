import { useState, useEffect, useCallback } from "react";
import { X, Check, AlertCircle, RefreshCw } from "lucide-react";
import { supabase, type MapFeature } from "../lib/supabase";

type QuizModeProps = {
  activeLayers: Set<string>;
  pendingAnswer: { target: MapFeature; lat: number; lng: number } | null;
  onClearAnswer: () => void;
  onClose: () => void;
};

export default function QuizMode({
  activeLayers,
  pendingAnswer,
  onClearAnswer,
  onClose,
}: QuizModeProps) {
  const [allFeatures, setAllFeatures] = useState<MapFeature[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<MapFeature | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [, setQuizAnswer] = useState<{ target: MapFeature; lat: number; lng: number } | null>(null);

  const fetchFeatures = useCallback(async () => {
    const { data, error } = await supabase
      .from("map_features")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching features for quiz:", error);
      return;
    }

    // Only marker-type features can be used for quiz (need lat/lng)
    const usable = (data || []).filter(
      (f: MapFeature) => f.type === "marker" && f.lat !== null && f.lng !== null && activeLayers.has(f.layer_id),
    );
    setAllFeatures(usable);
    if (usable.length > 0 && !currentQuestion) {
      pickRandomQuestion(usable);
    }
  }, [activeLayers, currentQuestion]);

  useEffect(() => {
    fetchFeatures();
  }, [fetchFeatures]);

  const pickRandomQuestion = (features: MapFeature[]) => {
    if (features.length === 0) return;
    const random = features[Math.floor(Math.random() * features.length)];
    setCurrentQuestion(random);
    setResult(null);
    setDistance(null);
  };

  useEffect(() => {
    if (pendingAnswer) {
      const { target, lat, lng } = pendingAnswer;
      if (target.lat === null || target.lng === null) return;

      const R = 6371;
      const dLat = ((lat - target.lat) * Math.PI) / 180;
      const dLng = ((lng - target.lng) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((target.lat * Math.PI) / 180) *
          Math.cos((lat * Math.PI) / 180) *
          Math.sin(dLng / 2) *
          Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const dist = R * c;

      setDistance(Math.round(dist));
      const isCorrect = dist < 50;
      setResult(isCorrect ? "correct" : "wrong");
      setScore((prev) => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
      }));
      onClearAnswer();
    }
  }, [pendingAnswer, onClearAnswer]);

  const handleNext = () => {
    pickRandomQuestion(allFeatures);
  };

  // Listen for map clicks during quiz mode
  useEffect(() => {
    if (!currentQuestion || result) return;
    const handleMapClick = (e: Event) => {
      const detail = (e as CustomEvent).detail as { lat: number; lng: number };
      setQuizAnswer({ target: currentQuestion, lat: detail.lat, lng: detail.lng });
    };
    window.addEventListener("quiz-map-click", handleMapClick);
    return () => window.removeEventListener("quiz-map-click", handleMapClick);
  }, [currentQuestion, result]);

  if (allFeatures.length === 0 && !currentQuestion) {
    return (
      <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[600] bg-white rounded-xl shadow-2xl border border-slate-200 p-4 max-w-md">
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle size={18} className="text-amber-500" />
          <p className="text-sm font-semibold text-slate-700">
            Soru-Cevap Modu için marker yok
          </p>
        </div>
        <p className="text-xs text-slate-500 mb-3">
          En az bir katmanı aktif hale getirin ve içinde en az bir marker olsun.
          (Polygon ve polyline'lar soru moduna uygun değildir.)
        </p>
        <button
          onClick={onClose}
          className="w-full py-2 bg-slate-800 text-white rounded-lg text-xs font-semibold"
        >
          Kapat
        </button>
      </div>
    );
  }

  return (
    <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[600] w-[420px] max-w-[90vw]">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-white text-sm font-bold">Soru-Cevap Modu</span>
            <span className="text-xs text-indigo-200">
              Skor: {score.correct}/{score.total}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-indigo-200 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4">
          {!result && currentQuestion && (
            <div className="text-center">
              <p className="text-xs text-slate-500 mb-1">Haritada şu noktayı bulun:</p>
              <p className="text-lg font-bold text-slate-800">
                {currentQuestion.name}
              </p>
              <p className="text-xs text-indigo-600 font-medium mt-2 animate-pulse">
                Haritada doğru yere tıklayın...
              </p>
            </div>
          )}

          {result && currentQuestion && (
            <div className="text-center space-y-2">
              {result === "correct" ? (
                <div className="flex items-center justify-center gap-2">
                  <Check size={24} className="text-emerald-500" />
                  <span className="text-lg font-bold text-emerald-600">Doğru!</span>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-2">
                    <AlertCircle size={24} className="text-red-500" />
                    <span className="text-lg font-bold text-red-600">Yanlış</span>
                  </div>
                  {distance !== null && (
                    <p className="text-xs text-slate-500">
                      Cevabınız {distance} km uzaktaydı. (50 km içinde doğru sayılır)
                    </p>
                  )}
                </div>
              )}
              <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-600">
                  <span className="font-semibold">{currentQuestion.name}</span>
                  {currentQuestion.note && (
                    <span className="block mt-1 text-slate-500">{currentQuestion.note}</span>
                  )}
                </p>
              </div>
              <button
                onClick={handleNext}
                className="w-full py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2"
              >
                <RefreshCw size={14} />
                Sonraki Soru
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
