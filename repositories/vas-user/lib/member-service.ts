// Member Service - Member existence check and validation
import { mockMembers } from './mock-ticket-data'

export interface MemberExistenceResult {
  email: string
  exists: boolean
  memberId?: string
  memberName?: string
}

/**
 * Check if email addresses belong to registered members
 * Used during group registration to validate participants
 */
export async function checkMemberExistence(
  emails: string[]
): Promise<MemberExistenceResult[]> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300))
  
  return emails.map(email => {
    const member = mockMembers.find(m => m.email.toLowerCase() === email.toLowerCase())
    
    if (member) {
      return {
        email,
        exists: true,
        memberId: member.id,
        memberName: member.name
      }
    }
    
    return {
      email,
      exists: false
    }
  })
}

/**
 * Get member by email
 */
export function getMemberByEmail(email: string) {
  return mockMembers.find(m => m.email.toLowerCase() === email.toLowerCase())
}

/**
 * Get member by ID
 */
export function getMemberById(id: string) {
  return mockMembers.find(m => m.id === id)
}
