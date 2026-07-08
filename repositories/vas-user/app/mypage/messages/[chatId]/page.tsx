'use client'

import React, { useState, useRef, useEffect, useMemo } from 'react'
import { useParams } from 'next/navigation'
import { Paperclip, Send, User, MoreVertical, Phone, Video, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  getAdvisorById,
  getGroupById,
  getMessagesForThread,
  sendMessage,
  markThreadAsReadByMember,
  type MessageRecord,
} from '@/lib/messages-data'
import { CURRENT_USER } from '@/lib/coaching-booking-data'
import { cn } from '@/lib/utils'

function formatMessageTime(iso: string) {
  const d = new Date(iso)
  return d.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', hour12: false })
}

export default function MessageChatPage() {
  const params = useParams()
  const rawId = params.chatId as string // e.g., 'direct_tanaka', 'group_g-101'

  const threadType: 'direct' | 'group' | null = rawId.startsWith('direct_')
    ? 'direct'
    : rawId.startsWith('group_')
      ? 'group'
      : null
  const chatId =
    threadType === 'direct'
      ? rawId.slice('direct_'.length)
      : threadType === 'group'
        ? rawId.slice('group_'.length)
        : ''

  const [messages, setMessages] = useState<MessageRecord[]>(() =>
    threadType ? getMessagesForThread(threadType, chatId, CURRENT_USER.id) : []
  )
  const [inputText, setInputText] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Determine header profile
  const profile = useMemo(() => {
    if (!threadType) return null
    if (threadType === 'direct') {
      const a = getAdvisorById(chatId)
      if (!a) return null
      return { id: a.id, name: a.name, avatar: a.avatar, role: a.role, type: 'direct' }
    } else {
      const g = getGroupById(chatId)
      if (!g) return null
      return { id: g.id, name: g.name, avatar: g.avatar, memberCount: g.member_count, type: 'group' }
    }
  }, [threadType, chatId])

  useEffect(() => {
    if (!threadType) return
    markThreadAsReadByMember(threadType, chatId, CURRENT_USER.id)
  }, [threadType, chatId])

  useEffect(() => {
    if (!threadType) return
    setMessages(getMessagesForThread(threadType, chatId, CURRENT_USER.id))
  }, [threadType, chatId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' })
  }, [messages.length])

  const handleSend = () => {
    const text = inputText.trim()
    if (!text || !profile || !threadType) return
    setSending(true)
    const msg = sendMessage({
      thread_type: threadType,
      chat_id: profile.id,
      member_id: CURRENT_USER.id,
      sender: 'member',
      text,
    })
    setMessages((prev) => [...prev, msg])
    setInputText('')
    setSending(false)
  }

  if (!profile) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-4 py-8">
        <p className="text-slate-500 text-center">チャットが見つかりません</p>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col bg-white">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-slate-200 bg-white">
        <div className="flex h-auto min-h-16 items-center justify-between gap-2 px-3 py-2 sm:px-4 md:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl font-bold",
              profile.type === 'direct' ? "bg-slate-200" : "border border-indigo-200 bg-indigo-100 text-indigo-600"
            )}>
              {profile.avatar}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="flex flex-wrap items-center gap-x-2 gap-y-1 font-bold text-slate-900">
                <span className="min-w-0 break-words">{profile.name}</span>
                {profile.type === 'group' && (
                  <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                    {profile.memberCount} メンバー
                  </span>
                )}
              </h1>
              {profile.type === 'direct' && (
                <p className="text-xs text-slate-500 break-words">{profile.role}</p>
              )}
            </div>
          </div>
          
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1 md:gap-2">
            <Button variant="ghost" size="icon" className="hidden rounded-full text-slate-500 sm:flex" type="button" aria-label="ビデオ">
              <Video className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="hidden rounded-full text-slate-500 sm:flex" type="button" aria-label="電話">
              <Phone className="h-5 w-5" />
            </Button>
            <div className="mx-1 hidden h-6 w-px bg-slate-200 sm:block" />
            <Button variant="ghost" size="icon" className="rounded-full text-slate-500" type="button" aria-label="検索">
              <Search className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full text-slate-500" type="button" aria-label="その他">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <div className="min-h-0 flex-1 overflow-y-auto scroll-smooth bg-slate-50/30 px-3 py-4 sm:px-4 md:px-6 md:py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Welcome Message or Initial Divider */}
          <div className="text-center my-6">
            <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-3 py-1 rounded-full uppercase tracking-wider">
              {profile.type === 'direct' ? 'チャットの開始' : 'スペースの開始'}
            </span>
          </div>

          {messages.map((msg, index) => {
            const isMine = msg.sender === 'member'
            const isSystem = msg.sender === 'system'
            const senderName = isMine ? 'あなた' : (msg.sender_name || (profile.type === 'direct' ? profile.name : 'Unknown'))
            const prevMsg = index > 0 ? messages[index - 1] : null
            const sameSenderAsPrev = prevMsg && prevMsg.sender === msg.sender && prevMsg.sender_name === msg.sender_name
            const timeStr = formatMessageTime(msg.created_at)

            // System message (e.g. joined group)
            if (isSystem) {
              return (
                <div key={msg.id} className="flex justify-center my-4">
                  <span className="text-xs text-slate-500 bg-slate-100/80 px-4 py-1.5 rounded-full">
                    {msg.text}
                  </span>
                </div>
              )
            }

            return (
              <div
                key={msg.id}
                className={cn(
                  'group flex hover:bg-slate-50/80 -mx-4 px-4 py-1 transition-colors rounded-lg',
                  sameSenderAsPrev ? 'mt-0.5' : 'mt-4'
                )}
              >
                {!isMine && (
                  <div className="shrink-0 w-10 mr-3">
                    {!sameSenderAsPrev && (
                      <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-sm border shadow-sm">
                        {profile.type === 'direct' ? profile.avatar : '👤'}
                      </div>
                    )}
                  </div>
                )}
                
                <div className={cn("flex flex-col flex-1", isMine ? "items-end ml-10" : "items-start")}>
                  {!sameSenderAsPrev && (
                    <div className="flex items-baseline gap-2 mb-1.5 px-1">
                      <span className="font-semibold text-sm text-slate-800">
                        {senderName}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {timeStr}
                      </span>
                    </div>
                  )}

                  <div
                    className={cn(
                      'max-w-[min(85%,36rem)] break-words px-4 py-2.5 text-[15px] leading-relaxed shadow-sm [overflow-wrap:anywhere]',
                      isMine
                        ? 'relative rounded-[18px] rounded-tr-[4px] bg-emerald-600 text-white'
                        : 'relative rounded-[18px] rounded-tl-[4px] border bg-white text-slate-800',
                      sameSenderAsPrev && isMine && 'rounded-tr-[18px]',
                      sameSenderAsPrev && !isMine && 'rounded-tl-[18px]'
                    )}
                  >
                    {msg.text.split('\n').map((line, i) => (
                      <React.Fragment key={i}>
                        {line}
                        <br />
                      </React.Fragment>
                    ))}

                    {/* Meta indicator (read receipt or edit) */}
                    {isMine && (
                      <div className="flex items-center justify-end mt-1">
                        <span className="text-[10px] text-emerald-100/90 font-medium">
                          {msg.read_at ? '既読' : ''}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {isMine && (
                  <div className="shrink-0 w-10 ml-3">
                     {!sameSenderAsPrev && (
                        <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-white shadow-sm ring-1 ring-slate-100 flex items-center justify-center bg-emerald-50 text-emerald-600">
                          <User className="h-4 w-4" />
                        </div>
                     )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* Input Area */}
      <div className="flex-shrink-0 bg-white border-t border-slate-200 p-4 pb-6 md:pb-4 md:px-6">
        <div className="max-w-4xl mx-auto flex items-end gap-2 bg-slate-50/50 rounded-[20px] p-2 border border-slate-200 focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-500 transition-all">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 h-10 w-10 rounded-full text-slate-500 hover:bg-slate-200"
            title="添付"
          >
            <Paperclip className="h-5 w-5" />
          </Button>
          <Textarea
            placeholder="メッセージを入力..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            rows={1}
            className="resize-none min-h-[40px] max-h-48 border-0 bg-transparent focus-visible:ring-0 p-2 shadow-none py-2 text-[15px]"
            disabled={sending}
          />
          <Button
            size="icon"
            className={cn(
              "shrink-0 h-10 w-10 rounded-full transition-all duration-300",
              inputText.trim() ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md" : "bg-slate-200 text-slate-400"
            )}
            onClick={handleSend}
            disabled={!inputText.trim() || sending}
            title="送信"
          >
            <Send className={cn("h-4 w-4", inputText.trim() ? "translate-x-0.5" : "")} />
          </Button>
        </div>
      </div>
    </div>
  )
}
