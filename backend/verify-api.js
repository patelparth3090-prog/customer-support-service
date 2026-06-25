// Backend API Verification Script

const BASE_URL = 'http://localhost:5001/api';

async function runTests() {
  console.log('--- Starting Backend API Verification Tests ---');
  let exitCode = 0;

  try {
    // 1. Test Login as User (Rohit Sohla)
    console.log('\n[TEST 1] Logging in as User (rohit@company.com)...');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'rohit@company.com', password: 'Password123' })
    });
    
    if (!loginRes.ok) throw new Error(`Login failed with status ${loginRes.status}`);
    const loginData = await loginRes.json();
    const userToken = loginData.token;
    console.log('✓ Login successful! Token received.');

    // 2. Test Get Profile (Me)
    console.log('\n[TEST 2] Fetching authenticated user profile...');
    const profileRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    if (!profileRes.ok) throw new Error(`Profile fetch failed with status ${profileRes.status}`);
    const profileData = await profileRes.json();
    console.log(`✓ Profile retrieved: ${profileData.full_name} (${profileData.role})`);

    // 3. Test RBAC: Access User List (Should fail for User)
    console.log('\n[TEST 3] Testing RBAC (User attempting to fetch all users list, should fail)...');
    const usersFailRes = await fetch(`${BASE_URL}/users`, {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    if (usersFailRes.status === 403) {
      console.log('✓ Correctly denied access (status 403 Forbidden).');
    } else {
      throw new Error(`RBAC failure! User received status ${usersFailRes.status} instead of 403`);
    }

    // 4. Test Login as Admin (OpsCenter Admin)
    console.log('\n[TEST 4] Logging in as Admin (admin@company.com)...');
    const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@company.com', password: 'Password123' })
    });
    if (!adminLoginRes.ok) throw new Error(`Admin login failed with status ${adminLoginRes.status}`);
    const adminLoginData = await adminLoginRes.json();
    const adminToken = adminLoginData.token;
    console.log('✓ Admin login successful! Token received.');

    // 5. Test Access User List (Should succeed for Admin)
    console.log('\n[TEST 5] Testing RBAC (Admin fetching all users list)...');
    const usersSuccessRes = await fetch(`${BASE_URL}/users`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    if (!usersSuccessRes.ok) throw new Error(`Admin failed to fetch users: status ${usersSuccessRes.status}`);
    const usersList = await usersSuccessRes.json();
    console.log(`✓ Users retrieved successfully. Count: ${usersList.length} users.`);

    // 6. Test Create Ticket as User
    console.log('\n[TEST 6] Creating a new ticket as User (Rohit)...');
    // Get departments list first
    const deptRes = await fetch(`${BASE_URL}/departments`, {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    const depts = await deptRes.json();
    const itSupportDept = depts.find(d => d.name === 'IT Support');

    const newTicketRes = await fetch(`${BASE_URL}/tickets`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${userToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: 'API Verification Ticket',
        description: 'Testing the automated ticket generation and comments API flow.',
        priority: 'high',
        department_id: itSupportDept.id
      })
    });
    if (!newTicketRes.ok) throw new Error(`Ticket creation failed: status ${newTicketRes.status}`);
    const ticketData = await newTicketRes.json();
    const ticketId = ticketData.ticket.id;
    console.log(`✓ Ticket created successfully! ID: #${ticketId}`);

    // 7. Test Add Comment as User
    console.log('\n[TEST 7] Adding a public comment as User (Rohit)...');
    const userCommentRes = await fetch(`${BASE_URL}/comments`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${userToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ticket_id: ticketId,
        comment_text: 'This is a public comment from the user.',
        is_internal: false
      })
    });
    if (!userCommentRes.ok) throw new Error(`User comment failed: status ${userCommentRes.status}`);
    console.log('✓ Public comment added.');

    // 8. Test Add Internal Note as Agent (Samir Shaikh)
    console.log('\n[TEST 8] Logging in as Agent (samir@company.com) & adding an internal note...');
    const agentLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'samir@company.com', password: 'Password123' })
    });
    const agentLoginData = await agentLoginRes.json();
    const agentToken = agentLoginData.token;

    const internalNoteRes = await fetch(`${BASE_URL}/comments`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${agentToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ticket_id: ticketId,
        comment_text: 'Internal agent note: Webhook verification looks solid.',
        is_internal: true
      })
    });
    if (!internalNoteRes.ok) throw new Error(`Internal note failed: status ${internalNoteRes.status}`);
    console.log('✓ Internal note added successfully.');

    // 9. Verify comments visibility (User should NOT see internal notes)
    console.log('\n[TEST 9] Verifying comment isolation (User fetches comments, should NOT see the internal note)...');
    const commentsUserRes = await fetch(`${BASE_URL}/comments/${ticketId}`, {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    const userComments = await commentsUserRes.json();
    
    // Check if internal comments are leaked
    const hasLeaked = userComments.some(c => c.is_internal);
    if (hasLeaked) {
      throw new Error('SECURITY FAILURE: Internal comments visible to standard customer!');
    }
    console.log(`✓ Success: User can only see public comments. Count: ${userComments.length}`);

    // Agent fetches comments (should see the internal note)
    console.log('Checking if Agent can see internal notes...');
    const commentsAgentRes = await fetch(`${BASE_URL}/comments/${ticketId}`, {
      headers: { 'Authorization': `Bearer ${agentToken}` }
    });
    const agentComments = await commentsAgentRes.json();
    const hasInternal = agentComments.some(c => c.is_internal);
    if (!hasInternal) {
      throw new Error('Agent failed to retrieve internal note!');
    }
    console.log(`✓ Success: Agent can see all comments. Count: ${agentComments.length}`);

    console.log('\n--- ALL BACKEND VERIFICATION TESTS PASSED SUCCESSFULLY! ---');
  } catch (error) {
    console.error('\n❌ Test execution failed:', error.message);
    exitCode = 1;
  }

  process.exit(exitCode);
}

runTests();
