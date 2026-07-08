import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RegistProgressBar } from "@/components/regist/regist-progress-bar";

export default function RegistCompletePage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
        <h1 className="text-center text-2xl font-bold tracking-tight text-gray-900 sm:text-[26px]">
          VAS会員登録
        </h1>

        <RegistProgressBar activeStepIndex={2} />

        <div className="mt-8 rounded-lg border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/80">
              <CheckCircle2 className="h-10 w-10" strokeWidth={1.75} />
            </div>
            <h2 className="mt-6 text-xl font-bold text-gray-900 sm:text-2xl">
              登録が完了しました
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-gray-600">
              VAS会員の登録ありがとうございます。
              <br />
              マイページから各種サービスをご利用いただけます。
            </p>
            <Button
              asChild
              className="mt-10 h-12 min-w-[260px] rounded-md bg-emerald-600 text-base font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <Link href="/mypage">マイページへ</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
