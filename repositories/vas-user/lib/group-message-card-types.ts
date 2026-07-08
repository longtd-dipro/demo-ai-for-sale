/**
 * Per-invitee message card system for group event registration.
 * Data model and template definitions.
 */

export type MessageMode = 'template' | 'custom'

export interface MessageCardTemplate {
  id: string
  title: string
  category: MessageCardCategory
  emoji: string
  default_message: string
  background_style?: string // CSS gradient or color
}

export type MessageCardCategory =
  | 'All'
  | '招待'
  | 'ありがとう'
  | '誕生日'
  | '恋人'
  | 'お祝い'

export interface ParticipantWithMessage {
  participant_id: string
  email: string
  name: string
  message_mode: MessageMode
  template_id: string | null
  message_content: string
}

export const MESSAGE_CARD_CATEGORIES: MessageCardCategory[] = [
  'All',
  '招待',
  'ありがとう',
  '誕生日',
  '恋人',
  'お祝い',
]

export const MESSAGE_CARD_TEMPLATES: MessageCardTemplate[] = [
  {
    id: 'invitation_01',
    title: 'Invitation',
    category: '招待',
    emoji: '🎉',
    default_message: '一緒にイベントに行きませんか？楽しみにしています！',
    background_style: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  {
    id: 'invitation_02',
    title: 'ご招待',
    category: '招待',
    emoji: '✨',
    default_message: 'ぜひご一緒に！心よりお待ちしております。',
    background_style: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  },
  {
    id: 'invitation_03',
    title: 'Welcome',
    category: '招待',
    emoji: '🌸',
    default_message: 'あなたの参加を、楽しみにしています。',
    background_style: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  },
  {
    id: 'thanks_01',
    title: 'Thank You',
    category: 'ありがとう',
    emoji: '💐',
    default_message: '日頃の感謝を込めて。ありがとうございます。',
    background_style: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  },
  {
    id: 'thanks_02',
    title: '感謝',
    category: 'ありがとう',
    emoji: '🙏',
    default_message: 'いつも本当にありがとう。これからもよろしく。',
    background_style: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  },
  {
    id: 'birthday_01',
    title: 'Happy Birthday',
    category: '誕生日',
    emoji: '🎂',
    default_message: 'お誕生日おめでとうございます！素敵な一年になりますように。',
    background_style: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  },
  {
    id: 'birthday_02',
    title: '誕生日お祝い',
    category: '誕生日',
    emoji: '🎈',
    default_message: 'お誕生日、おめでとう！一緒にお祝いしましょう。',
    background_style: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
  },
  {
    id: 'birthday_03',
    title: 'Birthday Wish',
    category: '誕生日',
    emoji: '🎁',
    default_message: 'Happy Birthday! 笑顔あふれる一年に。',
    background_style: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
  },
  {
    id: 'couple_01',
    title: 'For You',
    category: '恋人',
    emoji: '💕',
    default_message: 'あなたと一緒だから、いつも特別。',
    background_style: 'linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)',
  },
  {
    id: 'couple_02',
    title: '二人で',
    category: '恋人',
    emoji: '💖',
    default_message: '二人で参加しませんか？待っています。',
    background_style: 'linear-gradient(135deg, #ee9ca7 0%, #ffdde1 100%)',
  },
  {
    id: 'celebration_01',
    title: 'Congratulations',
    category: 'お祝い',
    emoji: '🎊',
    default_message: 'おめでとうございます！一緒に喜びを分かち合いましょう。',
    background_style: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
  },
  {
    id: 'celebration_02',
    title: 'お祝い',
    category: 'お祝い',
    emoji: '🥳',
    default_message: '心からお祝い申し上げます。',
    background_style: 'linear-gradient(135deg, #4776E6 0%, #8E54E9 100%)',
  },
]

export function getTemplatesByCategory(
  category: MessageCardCategory
): MessageCardTemplate[] {
  if (category === 'All') return MESSAGE_CARD_TEMPLATES
  return MESSAGE_CARD_TEMPLATES.filter((t) => t.category === category)
}

export function getTemplateById(id: string): MessageCardTemplate | undefined {
  return MESSAGE_CARD_TEMPLATES.find((t) => t.id === id)
}
