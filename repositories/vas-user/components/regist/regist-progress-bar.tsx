import { Mail, Pencil, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const REGIST_STEP_DEFS: {
  id: string;
  label: string;
  icon: typeof Mail;
}[] = [
  { id: "auth-mail", label: "認証メール", icon: Mail },
  { id: "account", label: "アカウント登録", icon: Pencil },
  { id: "done", label: "完了", icon: Check },
];

type StepState = "completed" | "active" | "pending";

function stepState(index: number, activeStepIndex: number): StepState {
  if (index < activeStepIndex) return "completed";
  if (index === activeStepIndex) return "active";
  return "pending";
}

export function RegistProgressBar({
  activeStepIndex,
}: {
  /** 0: 認証メール, 1: アカウント登録, 2: 完了 */
  activeStepIndex: number;
}) {
  return (
    <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 px-3 py-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-3 text-sm sm:gap-x-2">
        {REGIST_STEP_DEFS.map((step, index) => {
          const Icon = step.icon;
          const state = stepState(index, activeStepIndex);
          const isActive = state === "active";
          const isCompleted = state === "completed";
          const isPending = state === "pending";

          return (
            <div
              key={step.id}
              className="flex flex-wrap items-center gap-x-1 sm:gap-x-2"
            >
              <div
                className={cn(
                  "flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors",
                  isActive &&
                    "border border-red-500 bg-white text-red-600 shadow-sm",
                  isCompleted && "text-gray-400 opacity-80",
                  isPending && "text-gray-400 opacity-80"
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded border text-[13px] font-medium leading-none",
                    isActive && "border-red-500 bg-white text-red-600",
                    isCompleted &&
                      "border-gray-300 bg-gray-100 text-gray-500",
                    isPending && "border-gray-300 bg-gray-100 text-gray-400"
                  )}
                  aria-hidden
                >
                  <Icon className="h-4 w-4" strokeWidth={2} />
                </span>
                <span
                  className={cn(
                    "whitespace-nowrap font-medium",
                    isActive && "text-red-600",
                    !isActive && "text-gray-400"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {index < REGIST_STEP_DEFS.length - 1 && (
                <span
                  className="px-0.5 text-gray-400 select-none sm:px-1"
                  aria-hidden
                >
                  →
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
