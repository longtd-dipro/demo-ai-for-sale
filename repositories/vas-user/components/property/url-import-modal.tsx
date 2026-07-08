"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

interface UrlImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onParse: (url: string) => void;
  isLoading: boolean;
}

export function UrlImportModal({ isOpen, onClose, onParse, isLoading }: UrlImportModalProps) {
  const [url, setUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url) {
      onParse(url);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>物件URLを入力</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-2">
            <label htmlFor="url" className="text-sm font-medium text-slate-700">
              物件URL
            </label>
            <Input
              id="url"
              placeholder="https://www.rakumachi.jp/syuuekibukken/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={isLoading}
              className="h-11"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={onClose} type="button" disabled={isLoading}>
              キャンセル
            </Button>
            <Button type="submit" disabled={!url || isLoading} className="min-w-[100px]">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  解析中
                </>
              ) : (
                "解析する"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
