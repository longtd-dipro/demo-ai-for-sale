"use client";

import { useMemo, useState } from "react";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { BankListItem } from "@/lib/bank-types";

type Props = {
  banks: BankListItem[];
  value: string;
  onValueChange: (bankId: string) => void;
  onAddBank: () => void;
  /** 銀行選択のみ無効（マスタ追加ボタンは別途） */
  disabledSelect?: boolean;
  disabledAdd?: boolean;
  loading?: boolean;
};

export function BankSelectCombobox({
  banks,
  value,
  onValueChange,
  onAddBank,
  disabledSelect,
  disabledAdd,
  loading,
}: Props) {
  const [open, setOpen] = useState(false);

  const selected = useMemo(() => banks.find((b) => b.id === value) ?? null, [banks, value]);

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabledSelect || loading}
            className={cn(
              "h-auto min-h-11 w-full justify-between rounded-xl py-2.5 text-left font-normal sm:min-w-[280px] sm:flex-1"
            )}
          >
            <span className="line-clamp-2 flex flex-col items-start gap-0.5 text-left">
              {selected ? (
                <>
                  <span className="font-medium text-slate-900">{selected.bank_name}</span>
                  {selected.branch_name ? (
                    <span className="text-xs font-normal text-slate-500">{selected.branch_name}</span>
                  ) : null}
                </>
              ) : (
                <span className="text-muted-foreground">銀行を選択...</span>
              )}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[min(100vw-2rem,var(--radix-popover-trigger-width))] p-0" align="start">
          <Command>
            <CommandInput placeholder="銀行名・支店で検索..." className="h-10" />
            <CommandList className="max-h-[min(60vh,320px)]">
              <CommandEmpty>該当する銀行がありません</CommandEmpty>
              <CommandGroup>
                {banks.map((b) => {
                  const label = `${b.bank_name} ${b.branch_name ?? ""}`.trim();
                  return (
                    <CommandItem
                      key={b.id}
                      value={label}
                      onSelect={() => {
                        onValueChange(b.id);
                        setOpen(false);
                      }}
                      className="flex flex-col items-start gap-0.5 py-2"
                    >
                      <span className="flex w-full items-center gap-2">
                        <Check
                          className={cn("h-4 w-4 shrink-0", value === b.id ? "opacity-100" : "opacity-0")}
                        />
                        <span className="font-medium">{b.bank_name}</span>
                      </span>
                      {b.branch_name && (
                        <span className="pl-6 text-xs text-slate-500">{b.branch_name}</span>
                      )}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <Button
        type="button"
        variant="secondary"
        className="shrink-0 rounded-xl border border-slate-200 bg-white"
        onClick={onAddBank}
        disabled={disabledAdd || loading}
      >
        <Plus className="mr-1 h-4 w-4" />
        ＋銀行を追加
      </Button>
    </div>
  );
}
