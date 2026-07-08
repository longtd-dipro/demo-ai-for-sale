import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Event } from '@/lib/mock/events'

type Participant = {
  name: string
  email: string
  phone: string
  company: string
  role: string
}

type BookingState = {
  selectedEvent: Event | null
  registrationType: 'individual' | 'group'
  quantity: number
  paymentTiming: 'now' | 'later'
  purchaseType: 'normal' | 'gift' | 'bundle'
  participants: Participant[]
  showSuccessPopup: boolean
}

const emptyParticipant = (): Participant => ({ name: '', email: '', phone: '', company: '', role: '' })

const initialState: BookingState = {
  selectedEvent: null,
  registrationType: 'individual',
  quantity: 1,
  paymentTiming: 'now',
  purchaseType: 'normal',
  participants: [emptyParticipant()],
  showSuccessPopup: false,
}

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    setSelectedEvent(state, action: PayloadAction<Event>) {
      state.selectedEvent = action.payload
      state.quantity = 1
      state.participants = [emptyParticipant()]
      state.showSuccessPopup = false
    },
    setRegistrationType(state, action: PayloadAction<'individual' | 'group'>) {
      state.registrationType = action.payload
    },
    setQuantity(state, action: PayloadAction<number>) {
      const n = Math.max(1, Math.min(50, action.payload))
      state.quantity = n
      while (state.participants.length < n) state.participants.push(emptyParticipant())
      while (state.participants.length > n) state.participants.pop()
    },
    setPaymentTiming(state, action: PayloadAction<'now' | 'later'>) {
      state.paymentTiming = action.payload
    },
    setPurchaseType(state, action: PayloadAction<'normal' | 'gift' | 'bundle'>) {
      state.purchaseType = action.payload
    },
    addParticipant(state) {
      state.participants.push(emptyParticipant())
      state.quantity = state.participants.length
    },
    updateParticipant(state, action: PayloadAction<{ index: number; field: keyof Participant; value: string }>) {
      const { index, field, value } = action.payload
      if (state.participants[index]) state.participants[index][field] = value
    },
    confirmOrder(state) {
      state.showSuccessPopup = true
    },
    resetBooking() {
      return initialState
    },
  },
})

export const {
  setSelectedEvent, setRegistrationType, setQuantity,
  setPaymentTiming, setPurchaseType, addParticipant,
  updateParticipant, confirmOrder, resetBooking,
} = bookingSlice.actions

export default bookingSlice.reducer
