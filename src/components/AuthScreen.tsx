import { useState } from "react";
import { Map, Lock, Mail, LogIn, UserPlus } from "lucide-react";

type AuthScreenProps = {
  onSignIn: (email: string, password: string) => Promise<{ error: unknown }>;
  onSignUp: (email: string, password: string) => Promise<{ error: unknown }>;
};

export default function AuthScreen({ onSignIn, onSignUp }: AuthScreenProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } =
      mode === "signin"
        ? await onSignIn(email, password)
        : await onSignUp(email, password);

    setLoading(false);

    if (error) {
      const msg = error as { message?: string };
      setError(msg.message || "Bir hata oluştu");
    }
  };

  return (
    <div className="flex min-h-[100dvh] w-full items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center mb-3 shadow-lg">
            <Map size={32} className="text-white" />
          </div>
          <h1 className="text-center text-xl font-bold text-slate-800 sm:text-2xl">
            Vulpax Coğrafi Haritalar
          </h1>
          <p className="mt-1 text-xs text-slate-500">Çalışma Uygulaması</p>
        </div>

        <div className="mb-5 flex gap-1 rounded-lg bg-slate-100 p-1">
          <button
            onClick={() => setMode("signin")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-semibold transition-all ${
              mode === "signin"
                ? "bg-white text-slate-800 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <LogIn size={14} />
            Giriş Yap
          </button>
          <button
            onClick={() => setMode("signup")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-semibold transition-all ${
              mode === "signup"
                ? "bg-white text-slate-800 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <UserPlus size={14} />
            Kayıt Ol
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block">
              E-posta
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@email.com"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-slate-700"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block">
              Şifre
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-slate-700"
              />
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200">
              <p className="text-xs text-red-600 font-medium">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-800 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700 disabled:bg-slate-300"
          >
            {loading
              ? "Yükleniyor..."
              : mode === "signin"
              ? "Giriş Yap"
              : "Hesap Oluştur"}
          </button>
        </form>

        <p className="mt-4 text-center text-[10px] text-slate-400">
          {mode === "signin"
            ? "Hesabınız yok mu? Kayıt Ol sekmesine geçin."
            : "6 haneli minimum şifre ile hesap oluşturun."}
        </p>
      </div>
    </div>
  );
}
