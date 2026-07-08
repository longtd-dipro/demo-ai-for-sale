'use client'

import React from 'react'
import { MessageSquare } from 'lucide-react'

export default function MessagesHomePage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto bg-white px-4 py-8">
      <div className="mb-6 flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-slate-100">
        <MessageSquare className="h-10 w-10 text-slate-400" />
      </div>
      <h2 className="mb-2 text-center text-xl font-bold text-slate-800">
        チャットへようこそ
      </h2>
      <p className="max-w-sm text-center text-slate-500 break-words">
        リストからチャットを選択するか、「新しいチャット」からメッセージを開始しましょう。
      </p>
    </div>
  )
}
