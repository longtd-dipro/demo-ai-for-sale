"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegistProgressBar } from "@/components/regist/regist-progress-bar";
import { DUMMY_REGIST_VERIFICATION_CODE } from "@/lib/regist-dummy-auth";

function RequiredBadge() {
  return (
    <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold text-white bg-amber-500">
      必須
    </span>
  );
}

function isValidPasswordForDemo(pw: string): boolean {
  if (pw.length < 8 || pw.length > 32) return false;
  return /[a-zA-Z0-9]/.test(pw);
}

export default function RegistPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = () => {
    setFormError(null);
    const trimmed = code.trim();
    if (trimmed !== DUMMY_REGIST_VERIFICATION_CODE) {
      setFormError("確認コードが正しくありません。");
      return;
    }
    if (!isValidPasswordForDemo(password)) {
      setFormError(
        "パスワードは8〜32文字で、半角英数字を1文字以上含めてください。"
      );
      return;
    }
    setIsSubmitting(true);
    router.push("/regist/complete");
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
        <h1 className="text-center text-2xl font-bold tracking-tight text-gray-900 sm:text-[26px]">
          VAS会員登録
        </h1>

        <RegistProgressBar activeStepIndex={1} />

        {/* Card body */}
        <div className="mt-8 rounded-lg border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm leading-relaxed text-gray-700">
            確認コードを{" "}
            <span className="font-medium text-gray-900">
              dungptt+5@dipro-tech.com
            </span>{" "}
            宛に送信しました。
          </p>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-gray-600">
            <li>メールが届かない場合は、迷惑メールフォルダをご確認ください。</li>
            <li>ドメイン指定受信を設定されている方は、dipro-tech.com からのメールを受信できるよう設定してください。</li>
            <li>それでも届かない場合は、メールアドレスをご確認のうえ、再度お試しください。</li>
            <li>確認コードの有効期限は30分です。</li>
          </ul>

          <div className="mt-8 space-y-6">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <RequiredBadge />
                <Label htmlFor="code" className="text-sm font-medium text-gray-800">
                  確認コード
                </Label>
              </div>
              <p className="mb-2 text-xs text-gray-600">
                確認コードの有効時間は
                <span className="font-medium text-red-600">30分</span>
                です。
              </p>
              {process.env.NODE_ENV === "development" && (
                <p className="mb-2 rounded-md border border-dashed border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  開発用デモ: 確認コード{" "}
                  <span className="font-mono font-semibold">
                    {DUMMY_REGIST_VERIFICATION_CODE}
                  </span>
                  を入力すると完了画面へ進めます。
                </p>
              )}
              <Input
                id="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                className="h-11 max-w-md rounded border-gray-300"
                placeholder=""
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-800">
                メールアドレス（ログインID）
              </Label>
              <p className="mt-2 text-sm text-gray-800">
                dungptt+5@dipro-tech.com
              </p>
            </div>

            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <RequiredBadge />
                <Label htmlFor="password" className="text-sm font-medium text-gray-800">
                  パスワード
                </Label>
              </div>
              <div className="relative max-w-md">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  className="h-11 rounded border-gray-300 pr-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                  aria-label={showPassword ? "パスワードを隠す" : "パスワードを表示"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-600">
                8〜32文字で、半角英数字を1文字以上含めてください。
              </p>
            </div>
          </div>

          {formError && (
            <p
              className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-800"
              role="alert"
            >
              {formError}
            </p>
          )}

          <div className="mt-10 flex flex-col items-center gap-4">
            <Button
              type="button"
              className="h-12 min-w-[240px] rounded-md bg-emerald-600 text-base font-semibold text-white hover:bg-emerald-700"
              disabled={isSubmitting}
              onClick={handleSubmit}
            >
              {isSubmitting ? "処理中..." : "会員登録へ"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10 min-w-[240px] rounded-md border-red-500 bg-transparent text-sm font-medium text-red-600 hover:bg-red-50"
            >
              会員登録手続きを中止する
            </Button>
          </div>

          <p className="mt-8 text-center text-xs leading-relaxed text-red-600">
            ※Webブラウザの「戻る」ボタンやページの再読み込みは行わないでください。
          </p>
        </div>
      </div>
    </div>
  );
}
