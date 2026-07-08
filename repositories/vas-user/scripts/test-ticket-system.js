/**
 * 🧪 Console Testing Script for Ticket System
 * 
 * Run this in browser console at /mypage/tickets
 * to quickly test the business logic
 */

// === IMPORT FUNCTIONS (copy from lib files) ===

// 1️⃣ Test Invite Ticket
async function testInviteTicket() {
  console.log('🧪 TEST: Invite Ticket');
  console.log('─'.repeat(50));
  
  const result = await inviteTicket(
    'ticket-003', // UNASSIGNED ticket
    'test@example.com',
    'member-001' // Current user
  );
  
  console.log('✅ Result:', result);
  console.log('');
}

// 2️⃣ Test Revoke Invitation
async function testRevokeInvitation() {
  console.log('🧪 TEST: Revoke Invitation');
  console.log('─'.repeat(50));
  
  const result = await revokeInvitation(
    'ticket-002', // INVITED ticket
    'member-001'
  );
  
  console.log('✅ Result:', result);
  console.log('');
}

// 3️⃣ Test Unassign Ticket
async function testUnassignTicket() {
  console.log('🧪 TEST: Unassign Ticket');
  console.log('─'.repeat(50));
  
  const result = await unassignTicket(
    'ticket-005', // ASSIGNED to someone else
    'member-001'
  );
  
  console.log('✅ Result:', result);
  console.log('');
}

// 4️⃣ Test Error Cases
async function testErrorCases() {
  console.log('🧪 TEST: Error Cases');
  console.log('─'.repeat(50));
  
  // Try to invite already invited ticket
  try {
    await inviteTicket('ticket-002', 'new@email.com', 'member-001');
  } catch (error) {
    console.log('❌ Expected Error:', error.message);
  }
  
  // Try to unassign checked-in ticket
  try {
    await unassignTicket('ticket-004', 'member-001');
  } catch (error) {
    console.log('❌ Expected Error:', error.message);
  }
  
  console.log('');
}

// 5️⃣ Test Get Ticket Summary
function testGetTicketSummary() {
  console.log('🧪 TEST: Get Ticket Summary');
  console.log('─'.repeat(50));
  
  const summary = getTicketSummary('member-001');
  console.table(summary);
  console.log('');
}

// 6️⃣ View All Tickets State
function viewAllTicketsState() {
  console.log('📊 CURRENT TICKETS STATE');
  console.log('─'.repeat(50));
  
  mockTickets.forEach(ticket => {
    console.log(`
Ticket ID: ${ticket.id}
Event: ${ticket.event_id}
Status: ${ticket.status}
Member: ${ticket.member_id || 'N/A'}
Invited Email: ${ticket.invited_email || 'N/A'}
Assigned At: ${ticket.assigned_at || 'N/A'}
Checked In: ${ticket.checked_in_at || 'N/A'}
    `.trim());
    console.log('─'.repeat(50));
  });
}

// 🚀 Run All Tests
async function runAllTests() {
  console.clear();
  console.log('🎫 TICKET SYSTEM - COMPREHENSIVE TEST SUITE');
  console.log('═'.repeat(50));
  console.log('');
  
  viewAllTicketsState();
  testGetTicketSummary();
  
  await testInviteTicket();
  await testRevokeInvitation();
  await testUnassignTicket();
  await testErrorCases();
  
  console.log('✅ ALL TESTS COMPLETED');
}

// === QUICK COMMANDS ===
console.log(`
🎯 Quick Test Commands:
───────────────────────────────────────

1. View current state:
   viewAllTicketsState()

2. Get ticket summary:
   testGetTicketSummary()

3. Test invite:
   testInviteTicket()

4. Test revoke:
   testRevokeInvitation()

5. Test unassign:
   testUnassignTicket()

6. Test errors:
   testErrorCases()

7. Run all tests:
   runAllTests()

───────────────────────────────────────
💡 Tip: Open /mypage/tickets in browser
   and run these in console
`);
