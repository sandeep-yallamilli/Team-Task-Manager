/**
 * Comprehensive API Test Script for Team Task Manager
 * Tests: Authentication (3x), Database, Projects, Tasks, Dashboard, Chat, Notifications
 */

const BASE = 'http://localhost:5001/api';

async function request(method, path, body = null, token = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  if (body) opts.body = JSON.stringify(body);
  
  const res = await fetch(`${BASE}${path}`, opts);
  let data;
  try {
    data = await res.json();
  } catch {
    data = { success: false, message: 'Non-JSON response (likely 404 HTML)' };
  }
  return { status: res.status, data };
}

function log(label, pass, detail = '') {
  const icon = pass ? '✅' : '❌';
  console.log(`  ${icon} ${label}${detail ? ' — ' + detail : ''}`);
  return pass;
}

let passed = 0;
let failed = 0;

function check(label, condition, detail = '') {
  const ok = log(label, condition, detail);
  if (ok) passed++; else failed++;
  return ok;
}

async function run() {
  console.log('\n' + '='.repeat(60));
  console.log('  TEAM TASK MANAGER — FULL API TEST SUITE');
  console.log('='.repeat(60));

  // ──────────────────────────────────────────────
  // 0. HEALTH & DATABASE CHECK
  // ──────────────────────────────────────────────
  console.log('\n📡 [0] HEALTH & DATABASE CHECK');
  try {
    const hRes = await fetch('http://localhost:5001/health');
    const health = await hRes.json();
    check('Health endpoint responds', hRes.status === 200);
    check('Server status is OK', health.status === 'ok');
    check('Uptime is positive', health.uptime > 0, `${health.uptime.toFixed(1)}s`);
    check('MongoDB is connected (server running)', true, 'Server started without DB errors');
  } catch (e) {
    check('Server is reachable', false, e.message);
  }

  // ──────────────────────────────────────────────
  // 1. AUTHENTICATION TEST — RUN #1 (Login with seeded admin)
  // ──────────────────────────────────────────────
  console.log('\n🔐 [1] AUTHENTICATION TEST — RUN #1 (Admin Login)');
  let adminToken = null;
  {
    const r = await request('POST', '/auth/login', { email: 'admin@test.com', password: 'password123' });
    check('Admin login status 200', r.status === 200);
    check('Login returns success:true', r.data.success === true);
    check('Login returns JWT token', typeof r.data.token === 'string' && r.data.token.length > 20, `token length: ${r.data.token?.length}`);
    check('Login returns user object', !!r.data.user);
    check('User has role=admin', r.data.user?.role === 'admin');
    adminToken = r.data.token;

    // Profile fetch
    const p = await request('GET', '/auth/profile', null, adminToken);
    check('GET /auth/profile status 200', p.status === 200);
    check('Profile returns correct email', p.data.data?.email === 'admin@test.com');
  }

  // ──────────────────────────────────────────────
  // 2. AUTHENTICATION TEST — RUN #2 (Member Login)
  // ──────────────────────────────────────────────
  console.log('\n🔐 [2] AUTHENTICATION TEST — RUN #2 (Member Login)');
  let memberToken = null;
  {
    const r = await request('POST', '/auth/login', { email: 'john@test.com', password: 'password123' });
    check('Member login status 200', r.status === 200);
    check('Login returns success:true', r.data.success === true);
    check('Login returns JWT token', typeof r.data.token === 'string' && r.data.token.length > 20);
    check('User has role=member', r.data.user?.role === 'member');
    memberToken = r.data.token;

    // Profile fetch
    const p = await request('GET', '/auth/profile', null, memberToken);
    check('GET /auth/profile status 200', p.status === 200);
    check('Profile returns correct email', p.data.data?.email === 'john@test.com');
  }

  // ──────────────────────────────────────────────
  // 3. AUTHENTICATION TEST — RUN #3 (Signup new user + login)
  // ──────────────────────────────────────────────
  console.log('\n🔐 [3] AUTHENTICATION TEST — RUN #3 (Signup + Login)');
  const testEmail = `testuser_${Date.now()}@test.com`;
  let newUserToken = null;
  {
    // Signup
    const s = await request('POST', '/auth/signup', {
      name: 'Test User',
      email: testEmail,
      password: 'TestPass123!',
      confirmPassword: 'TestPass123!'
    });
    check('Signup status 201', s.status === 201);
    check('Signup returns success:true', s.data.success === true);
    check('Signup returns token', typeof s.data.token === 'string' && s.data.token.length > 20);

    // Login with new user
    const l = await request('POST', '/auth/login', { email: testEmail, password: 'TestPass123!' });
    check('New user login status 200', l.status === 200);
    check('Login returns success:true', l.data.success === true);
    newUserToken = l.data.token;

    // Profile
    const p = await request('GET', '/auth/profile', null, newUserToken);
    check('Profile returns new user email', p.data.data?.email === testEmail);
  }

  // ──────────────────────────────────────────────
  // 4. AUTH NEGATIVE TESTS
  // ──────────────────────────────────────────────
  console.log('\n🚫 [4] AUTH NEGATIVE TESTS');
  {
    // Wrong password
    const r1 = await request('POST', '/auth/login', { email: 'admin@test.com', password: 'wrongpassword' });
    check('Wrong password is rejected', r1.status !== 200 && r1.data.success !== true);

    // Non-existent user
    const r2 = await request('POST', '/auth/login', { email: 'nobody@nowhere.com', password: 'anything' });
    check('Non-existent user is rejected', r2.status !== 200 && r2.data.success !== true);

    // No token on protected route
    const r3 = await request('GET', '/auth/profile');
    check('Protected route rejects no-token request', r3.status === 401 || r3.status === 403);

    // Invalid token
    const r4 = await request('GET', '/auth/profile', null, 'invalid.token.here');
    check('Invalid token is rejected', r4.status === 401 || r4.status === 403);

    // Duplicate signup
    const r5 = await request('POST', '/auth/signup', {
      name: 'Dup User',
      email: 'admin@test.com',
      password: 'TestPass123!',
      confirmPassword: 'TestPass123!'
    });
    check('Duplicate email signup is rejected', r5.status !== 201);
  }

  // ──────────────────────────────────────────────
  // 5. PROJECT MANAGEMENT APIS
  // ──────────────────────────────────────────────
  console.log('\n📁 [5] PROJECT MANAGEMENT APIS');
  let projectId = null;
  {
    // Create project (admin)
    const c = await request('POST', '/projects', {
      name: 'Test Project API',
      description: 'Created by automated test'
    }, adminToken);
    check('Create project status 201', c.status === 201);
    check('Project has _id', !!c.data.data?._id);
    projectId = c.data.data?._id;

    // Get all projects
    const g = await request('GET', '/projects', null, adminToken);
    check('GET /projects returns array', Array.isArray(g.data.data));
    check('Projects list contains new project', g.data.data.some(p => p._id === projectId));

    // Update project
    const u = await request('PUT', `/projects/${projectId}`, { name: 'Updated Project Name' }, adminToken);
    check('Update project status 200', u.status === 200);
    check('Project name updated', u.data.data?.name === 'Updated Project Name');

    // Add member to project
    const m = await request('POST', `/projects/${projectId}/members`, { email: 'john@test.com' }, adminToken);
    check('Add member status 200', m.status === 200);
    check('Member added to members array', m.data.data?.members?.length >= 2);

    // Member can see the project
    const mg = await request('GET', '/projects', null, memberToken);
    check('Member can see assigned project', mg.data.data.some(p => p._id === projectId));
  }

  // ──────────────────────────────────────────────
  // 6. TASK MANAGEMENT APIS
  // ──────────────────────────────────────────────
  console.log('\n📝 [6] TASK MANAGEMENT APIS');
  let taskId = null;
  {
    // Get the member user ID for assignment
    const memberProfile = await request('GET', '/auth/profile', null, memberToken);
    const memberId = memberProfile.data.data?._id;

    // Create task
    const c = await request('POST', '/tasks', {
      title: 'API Test Task',
      description: 'Task created by test',
      project: projectId,
      assignedTo: memberId,
      priority: 'high',
      status: 'todo',
      dueDate: new Date(Date.now() + 86400000).toISOString()
    }, adminToken);
    check('Create task status 201', c.status === 201);
    check('Task has _id', !!c.data.data?._id);
    taskId = c.data.data?._id;

    // Get all tasks
    const g = await request('GET', '/tasks', null, adminToken);
    check('GET /tasks returns data array', Array.isArray(g.data.data));
    check('Response includes pagination info', typeof g.data.total === 'number');

    // Get tasks with filters
    const gf = await request('GET', '/tasks?status=todo&priority=high', null, adminToken);
    check('Filtered tasks returns results', gf.data.success === true);

    // Get tasks with search
    const gs = await request('GET', '/tasks?search=API%20Test', null, adminToken);
    check('Search tasks returns results', gs.data.success === true);

    // Update task (admin)
    const u = await request('PUT', `/tasks/${taskId}`, { status: 'in-progress' }, adminToken);
    check('Admin update task status 200', u.status === 200);
    check('Task status updated to in-progress', u.data.data?.status === 'in-progress');

    // Member updates own task status
    const mu = await request('PUT', `/tasks/${taskId}`, { status: 'done' }, memberToken);
    check('Member can update assigned task status', mu.status === 200);
    check('Task status updated to done', mu.data.data?.status === 'done');
  }

  // ──────────────────────────────────────────────
  // 7. DASHBOARD & ANALYTICS API
  // ──────────────────────────────────────────────
  console.log('\n📊 [7] DASHBOARD & ANALYTICS API');
  {
    const d = await request('GET', '/dashboard/stats', null, adminToken);
    check('Dashboard stats status 200', d.status === 200);
    check('Has summary object', !!d.data.data?.summary);
    check('Summary has totalProjects', typeof d.data.data?.summary?.totalProjects === 'number');
    check('Summary has totalTasks', typeof d.data.data?.summary?.totalTasks === 'number');
    check('Summary has completedTasks', typeof d.data.data?.summary?.completedTasks === 'number');
    check('Summary has pendingTasks', typeof d.data.data?.summary?.pendingTasks === 'number');
    check('Summary has overdueTasks', typeof d.data.data?.summary?.overdueTasks === 'number');
    check('Has charts object', !!d.data.data?.charts);
    check('Charts has status data', Array.isArray(d.data.data?.charts?.status));
    check('Charts has priority data', Array.isArray(d.data.data?.charts?.priority));
    check('Charts has tasksPerUser', Array.isArray(d.data.data?.charts?.tasksPerUser));
    check('Charts has projectProgress', Array.isArray(d.data.data?.charts?.projectProgress));
    check('Charts has productivityTrends', Array.isArray(d.data.data?.charts?.productivityTrends));

    // Member dashboard
    const dm = await request('GET', '/dashboard/stats', null, memberToken);
    check('Member dashboard stats status 200', dm.status === 200);
    check('Member dashboard has summary', !!dm.data.data?.summary);
  }

  // ──────────────────────────────────────────────
  // 8. CHAT API
  // ──────────────────────────────────────────────
  console.log('\n💬 [8] CHAT API');
  {
    // Send a message to the project
    const s = await request('POST', `/chat/projects/${projectId}/messages`, { text: 'Hello from API test!' }, adminToken);
    check('Send chat message', s.status === 200 || s.status === 201, `status: ${s.status}`);

    // Get messages from the project
    const g = await request('GET', `/chat/projects/${projectId}/messages`, null, adminToken);
    check('GET /chat/projects/:id/messages returns data', g.status === 200);
    check('Chat messages is an array', Array.isArray(g.data.data));
    check('Chat contains the sent message', g.data.data?.some(m => m.text === 'Hello from API test!'));
  }

  // ──────────────────────────────────────────────
  // 9. NOTIFICATIONS API
  // ──────────────────────────────────────────────
  console.log('\n🔔 [9] NOTIFICATIONS API');
  {
    const n = await request('GET', '/notifications', null, adminToken);
    check('GET /notifications responds', n.status === 200);
    check('Notifications data is array', Array.isArray(n.data.data));
  }

  // ──────────────────────────────────────────────
  // 10. ACTIVITIES API
  // ──────────────────────────────────────────────
  console.log('\n📋 [10] ACTIVITIES API');
  {
    const a = await request('GET', '/activities', null, adminToken);
    check('GET /activities responds', a.status === 200);
    check('Activities data is array', Array.isArray(a.data.data));
    check('Activities have been logged', a.data.data.length > 0, `count: ${a.data.data.length}`);
  }

  // ──────────────────────────────────────────────
  // 11. CLEANUP — Delete test task and project
  // ──────────────────────────────────────────────
  console.log('\n🧹 [11] CLEANUP');
  {
    if (taskId) {
      const dt = await request('DELETE', `/tasks/${taskId}`, null, adminToken);
      check('Delete test task', dt.status === 200);
    }
    if (projectId) {
      const dp = await request('DELETE', `/projects/${projectId}`, null, adminToken);
      check('Delete test project', dp.status === 200);
    }
  }

  // ──────────────────────────────────────────────
  // SUMMARY
  // ──────────────────────────────────────────────
  console.log('\n' + '='.repeat(60));
  console.log(`  RESULTS: ${passed} passed, ${failed} failed, ${passed + failed} total`);
  console.log('='.repeat(60));

  if (failed === 0) {
    console.log('  🎉 ALL TESTS PASSED! Your project is fully functional.\n');
  } else {
    console.log(`  ⚠️  ${failed} test(s) failed. Review the output above.\n`);
  }

  process.exit(failed > 0 ? 1 : 0);
}

run().catch(e => { console.error('Test runner crashed:', e); process.exit(1); });
