import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Server } from 'node:http';
import { spawn } from 'node:child_process';

const originalCwd = process.cwd();
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-http-local-auth-'));
process.chdir(temporaryRoot);
process.env.AUTH_MODE = 'local';
process.env.AUTH_ALLOW_REGISTRATION = 'false';
process.env.AUTH_STORE_PATH = path.join(temporaryRoot, 'identity.json');
process.env.AINUN_VOICE_NODE_TOKEN = '';

let server: Server | undefined;
try {
  const { createApp } = await import('../server.ts');
  const auth = await import('../server/localAuth.ts');
  const voiceAuth = await import('../server/voiceNodeAuth.ts');
  const admin = auth.createUser('http-admin@example.test', 'test-password-123456', 'HTTP Admin');
  assert.equal(admin.role, 'admin');

  const app = await createApp({ includeFrontend: false });
  const activeServer = app.listen(0, '127.0.0.1');
  server = activeServer;
  await new Promise<void>((resolve, reject) => {
    activeServer.once('listening', resolve);
    activeServer.once('error', reject);
  });
  const address = activeServer.address();
  assert.ok(address && typeof address === 'object');
  const base = `http://127.0.0.1:${address.port}`;

  for (const route of [
    '/api/ainun/voice/benchmarks',
    '/api/ainun/voice/orchestration/status',
  ]) {
    const response = await fetch(base + route);
    assert.equal(response.status, 401, `${route} must require a browser session in local-auth mode`);
  }

  const tokenRequired = await fetch(base + '/api/ainun/voice/nodes/heartbeat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: 'local-node', name: 'Local node' }),
  });
  assert.equal(tokenRequired.status, 401, 'worker route requires an individual provisioned credential');

  const origin = base;
  const login = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin },
    body: JSON.stringify({ email: admin.email, password: 'test-password-123456' }),
  });
  assert.equal(login.status, 200);
  const setCookie = login.headers.get('set-cookie');
  assert.ok(setCookie, 'successful login must set a session cookie');
  const cookie = setCookie.split(';', 1)[0];

  const createProject = await fetch(base + '/api/projects', {
    method: 'POST',
    headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ title: '3D asset access test' }),
  });
  assert.equal(createProject.status, 201);
  const projectBody = await createProject.json() as { project: { id: string } };
  const projectAssetUrl = `${base}/api/projects/${projectBody.project.id}/3d-assets`;
  const anonymousAssetList = await fetch(projectAssetUrl);
  assert.equal(anonymousAssetList.status, 401, 'anonymous users cannot list project 3D assets');
  const anonymousAssetUpload = await fetch(projectAssetUrl, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ filename: 'model.glb', dataUrl: 'data:model/gltf-binary;base64,AA==' }),
  });
  assert.equal(anonymousAssetUpload.status, 401, 'anonymous users cannot upload project 3D assets');

  const validGlb = Buffer.alloc(12);
  validGlb.write('glTF', 0, 'ascii');
  validGlb.writeUInt32LE(2, 4);
  validGlb.writeUInt32LE(12, 8);
  const uploadAsset = await fetch(projectAssetUrl, {
    method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({
      filename: 'model.glb',
      dataUrl: `data:model/gltf-binary;base64,${validGlb.toString('base64')}`,
    }),
  });
  assert.equal(uploadAsset.status, 201, 'project owner can upload a validated 3D asset');
  const uploadBody = await uploadAsset.json() as { asset: { id: string } };
  const readAsset = await fetch(`${projectAssetUrl}/${uploadBody.asset.id}`, { headers: { cookie } });
  assert.equal(readAsset.status, 200, 'project owner can read an uploaded 3D asset');
  assert.deepEqual(Buffer.from(await readAsset.arrayBuffer()), validGlb);

  const parallelUploads = await Promise.all(['parallel-a.glb', 'parallel-b.glb'].map((filename) => fetch(projectAssetUrl, {
    method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ filename, dataUrl: `data:model/gltf-binary;base64,${validGlb.toString('base64')}` }),
  })));
  assert.deepEqual(parallelUploads.map((response) => response.status), [201, 201],
    'concurrent project asset uploads should both commit successfully');
  const manifestResponse = await fetch(projectAssetUrl, { headers: { cookie } });
  const manifestBody = await manifestResponse.json() as { assets: Array<{ originalFilename: string }> };
  assert.equal(manifestBody.assets.length, 3, 'atomic manifest update must retain concurrent uploads and the original asset');

  // Integration: an asset-stage fsync failure must not publish an asset or add it to the manifest.
  const assetStageOriginalFsync = fs.fsyncSync;
  let assetStageFsyncCalls = 0;
  Object.defineProperty(fs, 'fsyncSync', {
    configurable: true,
    value: (descriptor: number) => {
      assetStageFsyncCalls += 1;
      if (assetStageFsyncCalls === 2) {
        const failure = new Error('injected staged asset fsync failure') as NodeJS.ErrnoException;
        failure.code = 'EIO';
        throw failure;
      }
      return assetStageOriginalFsync(descriptor);
    },
  });
  let stagedAssetFailure: Response;
  try {
    stagedAssetFailure = await fetch(projectAssetUrl, {
      method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
      body: JSON.stringify({ filename: 'staged-fsync-failure.glb', dataUrl: `data:model/gltf-binary;base64,${validGlb.toString('base64')}` }),
    });
  } finally {
    Object.defineProperty(fs, 'fsyncSync', { configurable: true, value: assetStageOriginalFsync });
  }
  assert.equal(stagedAssetFailure!.status, 400, 'asset-stage fsync failure must reject upload before manifest publication');
  const manifestAfterStageFailure = await fetch(projectAssetUrl, { headers: { cookie } });
  const manifestAfterStageFailureBody = await manifestAfterStageFailure.json() as { assets: Array<{ originalFilename: string }> };
  assert.equal(manifestAfterStageFailureBody.assets.some((asset) => asset.originalFilename === 'staged-fsync-failure.glb'), false,
    'asset-stage fsync failure must not publish a manifest record');

  // Integration: directory fsync fails after manifest rename. The API must report the committed asset,
  // not delete the promoted file or invite a duplicate retry.
  const durabilityOriginalFsync = fs.fsyncSync;
  let durabilityFsyncCalls = 0;
  Object.defineProperty(fs, 'fsyncSync', {
    configurable: true,
    value: (descriptor: number) => {
      durabilityFsyncCalls += 1;
      if (durabilityFsyncCalls === 5) {
        const failure = new Error('injected manifest directory fsync failure') as NodeJS.ErrnoException;
        failure.code = 'EIO';
        throw failure;
      }
      return durabilityOriginalFsync(descriptor);
    },
  });
  let durabilityUpload: Response;
  try {
    durabilityUpload = await fetch(projectAssetUrl, {
      method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
      body: JSON.stringify({ filename: 'post-commit-fsync.glb', dataUrl: `data:model/gltf-binary;base64,${validGlb.toString('base64')}` }),
    });
  } finally {
    Object.defineProperty(fs, 'fsyncSync', { configurable: true, value: durabilityOriginalFsync });
  }
  assert.equal(durabilityUpload!.status, 201, 'post-commit fsync failure must not turn a committed upload into a retryable failure');
  const durabilityBody = await durabilityUpload!.json() as { asset: { id: string }; durabilityWarning?: string };
  assert.match(durabilityBody.durabilityWarning ?? '', /committed atomically/i);
  const committedAfterFsyncFailure = await fetch(`${projectAssetUrl}/${durabilityBody.asset.id}`, { headers: { cookie } });
  assert.equal(committedAfterFsyncFailure.status, 200, 'manifest-committed asset must remain readable after post-commit fsync failure');

  // Count quota boundary: exactly 200 assets is allowed; the 201st is rejected.
  const countProjectResponse = await fetch(base + '/api/projects', {
    method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ title: '3D exact count quota test' }),
  });
  assert.equal(countProjectResponse.status, 201);
  const countProject = await countProjectResponse.json() as { project: { id: string } };
  const countAssetDir = path.join(temporaryRoot, 'storage', 'projects', countProject.project.id, '3d-assets');
  fs.mkdirSync(countAssetDir, { recursive: true });
  const countManifest = Array.from({ length: 199 }, (_, index) => {
    const id = `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`;
    const storedFilename = `${id}.glb`;
    fs.writeFileSync(path.join(countAssetDir, storedFilename), Buffer.from([0]));
    return { id, storedFilename, sizeBytes: 1 };
  });
  fs.writeFileSync(path.join(countAssetDir, 'manifest.json'), JSON.stringify(countManifest));
  const countAssetUrl = `${base}/api/projects/${countProject.project.id}/3d-assets`;
  const twoHundredth = await fetch(countAssetUrl, {
    method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ filename: 'asset-200.glb', dataUrl: `data:model/gltf-binary;base64,${validGlb.toString('base64')}` }),
  });
  assert.equal(twoHundredth.status, 201, 'the 200th project asset must be accepted');
  const twoHundredFirst = await fetch(countAssetUrl, {
    method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ filename: 'asset-201.glb', dataUrl: `data:model/gltf-binary;base64,${validGlb.toString('base64')}` }),
  });
  assert.equal(twoHundredFirst.status, 400, 'the 201st project asset must be rejected');

  // Byte quota boundary: an upload that lands exactly on 500 MiB is accepted once, without double counting.
  const byteProjectResponse = await fetch(base + '/api/projects', {
    method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ title: '3D exact byte quota test' }),
  });
  assert.equal(byteProjectResponse.status, 201);
  const byteProject = await byteProjectResponse.json() as { project: { id: string } };
  const byteAssetDir = path.join(temporaryRoot, 'storage', 'projects', byteProject.project.id, '3d-assets');
  fs.mkdirSync(byteAssetDir, { recursive: true });
  const nearLimitFilename = '00000000-0000-4000-8000-000000000001.glb';
  const nearLimitPath = path.join(byteAssetDir, nearLimitFilename);
  fs.writeFileSync(nearLimitPath, Buffer.alloc(1));
  fs.truncateSync(nearLimitPath, 500 * 1024 * 1024 - validGlb.byteLength);
  fs.writeFileSync(path.join(byteAssetDir, 'manifest.json'), JSON.stringify([{
    id: '00000000-0000-4000-8000-000000000001',
    storedFilename: nearLimitFilename,
    sizeBytes: 500 * 1024 * 1024 - validGlb.byteLength,
  }]));
  const byteAssetUrl = `${base}/api/projects/${byteProject.project.id}/3d-assets`;
  const exactLimitUpload = await fetch(byteAssetUrl, {
    method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ filename: 'exact-limit.glb', dataUrl: `data:model/gltf-binary;base64,${validGlb.toString('base64')}` }),
  });
  assert.equal(exactLimitUpload.status, 201, 'upload ending exactly at 500 MiB must be accepted without double counting');
  const overLimitUpload = await fetch(byteAssetUrl, {
    method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ filename: 'over-limit.glb', dataUrl: `data:model/gltf-binary;base64,${validGlb.toString('base64')}` }),
  });
  assert.equal(overLimitUpload.status, 400, 'upload exceeding 500 MiB must be rejected');

  const benchmarks = await fetch(base + '/api/ainun/voice/benchmarks', {
    headers: { cookie },
  });
  assert.equal(benchmarks.status, 200, 'authenticated admin can read benchmark results');

  const benchmarkAudioName = 'vjob-11111111-1111-4111-8111-111111111111.wav';
  const benchmarkAudioDir = path.join(temporaryRoot, 'storage', 'voice-benchmark-audio');
  fs.mkdirSync(benchmarkAudioDir, { recursive: true });
  fs.writeFileSync(path.join(benchmarkAudioDir, benchmarkAudioName), Buffer.from('private benchmark audio'));
  const adminAudio = await fetch(base + `/api/ainun/voice/benchmarks/audio/${benchmarkAudioName}`, { headers: { cookie } });
  assert.equal(adminAudio.status, 200, 'admin can retrieve benchmark audio');

  const operationalStatus = await fetch(base + '/api/ainun/voice/orchestration/status', {
    headers: { cookie },
  });
  assert.equal(operationalStatus.status, 200, 'authenticated session can read operational status');

  const exportCsv = await fetch(base + '/api/ainun/voice/benchmarks/export.csv', {
    headers: { cookie },
  });
  assert.equal(exportCsv.status, 200, 'authenticated admin can export benchmark CSV');

  const provision = await fetch(base + '/api/ainun/voice/nodes', {
    method: 'POST',
    headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Provisioned Kokoro Node', capabilities: ['kokoro-tts'], maxConcurrency: 2 }),
  });
  assert.equal(provision.status, 201);
  const provisioned = await provision.json() as {
    node: { id: string; name: string; capabilities: string[]; maxConcurrency: number };
    token: string;
  };
  assert.ok(provisioned.token.startsWith('lvn_'));
  assert.equal(provisioned.node.capabilities[0], 'kokoro-tts');
  const credentialStore = fs.readFileSync(path.join(temporaryRoot, 'storage', 'voice-node-credentials.json'), 'utf8');
  assert.equal(credentialStore.includes(provisioned.token), false, 'raw credential must never be persisted');
  assert.match(credentialStore, /"tokenHash": "[a-f0-9]{64}"/, 'only a SHA-256 digest is persisted');

  const listNodes = await fetch(base + '/api/ainun/voice/nodes', { headers: { cookie } });
  assert.equal(listNodes.status, 200);
  const listed = await listNodes.json() as { nodes: Array<Record<string, unknown>> };
  assert.equal(listed.nodes.length, 1);
  assert.equal('tokenHash' in listed.nodes[0]!, false);
  assert.equal('token' in listed.nodes[0]!, false);

  const workerHeaders = { 'content-type': 'application/json', 'x-ainun-node-token': provisioned.token };
  const heartbeat = await fetch(base + '/api/ainun/voice/nodes/heartbeat', {
    method: 'POST', headers: workerHeaders,
    body: JSON.stringify({ id: 'spoofed-node-id', name: 'Attacker Node', capabilities: ['piper-tts'], maxConcurrency: 8 }),
  });
  assert.equal(heartbeat.status, 200);
  const heartbeatBody = await heartbeat.json() as { node: { id: string; name: string; capabilities: string[]; maxConcurrency: number } };
  assert.equal(heartbeatBody.node.id, provisioned.node.id, 'worker identity must come from its credential');
  assert.equal(heartbeatBody.node.name, provisioned.node.name, 'worker cannot overwrite provisioned node name');
  assert.deepEqual(heartbeatBody.node.capabilities, ['kokoro-tts'], 'worker cannot self-assign capabilities');
  assert.equal(heartbeatBody.node.maxConcurrency, 2, 'worker cannot self-assign concurrency');

  const workerCannotEnqueue = await fetch(base + '/api/ainun/voice/jobs', {
    method: 'POST', headers: workerHeaders,
    body: JSON.stringify({ providerId: 'kokoro-tts', text: 'Unauthorized worker enqueue.' }),
  });
  assert.equal(workerCannotEnqueue.status, 401, 'worker credentials cannot create benchmark jobs');

  const queueJob = await fetch(base + '/api/ainun/voice/jobs', {
    method: 'POST',
    headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({
      providerId: 'kokoro-tts', text: 'Per-node identity HTTP regression.',
      language: 'id', voiceId: 'id-local-voice',
    }),
  });
  assert.equal(queueJob.status, 403, 'authenticated admins still cannot enqueue a provider without an exact approved voice manifest');
  const queueBlocked = await queueJob.json() as { error: string };
  assert.match(queueBlocked.error, /License Gate blocked queue creation: REVIEW_REQUIRED/);

  const claim = await fetch(base + '/api/ainun/voice/jobs/claim', {
    method: 'POST', headers: workerHeaders,
    body: JSON.stringify({ nodeId: 'spoofed-node-id' }),
  });
  assert.equal(claim.status, 200);
  const emptyClaim = await claim.json() as { job: null };
  assert.equal(emptyClaim.job, null, 'a worker cannot claim a job rejected by the license gate');

  const secondProvision = await fetch(base + '/api/ainun/voice/nodes', {
    method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Second Piper Node', capabilities: ['piper-tts'], maxConcurrency: 1 }),
  });
  assert.equal(secondProvision.status, 201);
  const secondNode = await secondProvision.json() as { node: { id: string }; token: string };
  const secondHeaders = { 'content-type': 'application/json', 'x-ainun-node-token': secondNode.token };
  const concurrentProvisioning = await Promise.all(['Parallel Node A', 'Parallel Node B'].map((name) => fetch(base + '/api/ainun/voice/nodes', {
    method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ name, capabilities: ['piper-tts'], maxConcurrency: 1 }),
  })));
  assert.deepEqual(concurrentProvisioning.map((response) => response.status), [201, 201],
    'concurrent admin credential provisioning should both succeed');
  const allNodesResponse = await fetch(base + '/api/ainun/voice/nodes', { headers: { cookie } });
  const allNodes = await allNodesResponse.json() as { nodes: Array<{ name: string }> };
  assert.equal(allNodes.nodes.length, 4, 'credential store lock must preserve both concurrent node registrations');
  // Seed an isolated, synthetic running-job fixture to test lease ownership only.
  // This is not an enqueued provider job and does not enable any TTS runtime.
  const orchestrationPath = path.join(temporaryRoot, 'storage', 'voice-orchestration.json');
  const orchestrationState = JSON.parse(fs.readFileSync(orchestrationPath, 'utf8')) as {
    nodes: Array<Record<string, unknown>>;
    jobs: Array<Record<string, unknown>>;
  };
  const syntheticJobId = 'vjob-00000000-0000-4000-8000-000000000001';
  const fixtureNow = new Date().toISOString();
  orchestrationState.jobs.push({
    id: syntheticJobId, kind: 'benchmark', providerId: 'fixture-approved',
    text: 'Synthetic lease ownership fixture', language: 'id', voiceId: 'fixture-voice',
    paceRate: 1, expressionStyle: 'neutral', status: 'running',
    assignedNodeId: provisioned.node.id, createdAt: fixtureNow, updatedAt: fixtureNow,
    leaseExpiresAt: new Date(Date.now() + 5 * 60_000).toISOString(), leaseToken: 'd'.repeat(64), leaseEpoch: 1,
    result: null, error: null, licenseGateDecision: 'ALLOW', licenseGateReasonCodes: [],
  });
  fs.writeFileSync(orchestrationPath, JSON.stringify(orchestrationState, null, 2));

  const wrongOwnerRenewal = await fetch(base + `/api/ainun/voice/jobs/${syntheticJobId}/renew`, {
    method: 'POST', headers: secondHeaders, body: JSON.stringify({ nodeId: provisioned.node.id, leaseToken: 'd'.repeat(64) }),
  });
  assert.equal(wrongOwnerRenewal.status, 409, 'another provisioned node cannot renew this node lease');

  const rightfulRenewal = await fetch(base + `/api/ainun/voice/jobs/${syntheticJobId}/renew`, {
    method: 'POST', headers: workerHeaders, body: JSON.stringify({ leaseToken: 'd'.repeat(64) }),
  });
  assert.equal(rightfulRenewal.status, 200, 'the credential owner can renew its own synthetic lease fixture');
  const reclaimedState = JSON.parse(fs.readFileSync(orchestrationPath, 'utf8')) as { jobs: Array<Record<string, unknown>> };
  const reclaimedJob = reclaimedState.jobs.find((job) => job.id === syntheticJobId)!;
  reclaimedJob.leaseToken = 'e'.repeat(64);
  reclaimedJob.leaseEpoch = 2;
  reclaimedJob.leaseExpiresAt = new Date(Date.now() + 5 * 60_000).toISOString();
  fs.writeFileSync(orchestrationPath, JSON.stringify(reclaimedState, null, 2));
  const staleTokenRenewal = await fetch(base + `/api/ainun/voice/jobs/${syntheticJobId}/renew`, {
    method: 'POST', headers: workerHeaders, body: JSON.stringify({ leaseToken: 'd'.repeat(64) }),
  });
  assert.equal(staleTokenRenewal.status, 409, 'a previous lease token from the same node cannot renew after re-claim');
  const currentTokenRenewal = await fetch(base + `/api/ainun/voice/jobs/${syntheticJobId}/renew`, {
    method: 'POST', headers: workerHeaders, body: JSON.stringify({ leaseToken: 'e'.repeat(64) }),
  });
  assert.equal(currentTokenRenewal.status, 200, 'the current fencing token can renew the re-claimed lease');
  const staleTokenCompletion = await fetch(base + `/api/ainun/voice/jobs/${syntheticJobId}/complete`, {
    method: 'POST', headers: workerHeaders,
    body: JSON.stringify({ status: 'completed', leaseToken: 'd'.repeat(64), result: { modelVersion: 'stale-fixture' } }),
  });
  assert.equal(staleTokenCompletion.status, 409, 'a previous lease token from the same node cannot complete after re-claim');

  const completeFixture = await fetch(base + `/api/ainun/voice/jobs/${syntheticJobId}/complete`, {
    method: 'POST', headers: workerHeaders,
    body: JSON.stringify({ status: 'completed', leaseToken: 'e'.repeat(64), result: { voiceId: 'fixture-voice', modelVersion: 'fixture-only' } }),
  });
  assert.equal(completeFixture.status, 200, 'synthetic lease fixture can complete under its owner credential');

  const revoke = await fetch(base + `/api/ainun/voice/nodes/${provisioned.node.id}`, {
    method: 'DELETE', headers: { cookie, origin },
  });
  assert.equal(revoke.status, 200);
  const revokedHeartbeat = await fetch(base + '/api/ainun/voice/nodes/heartbeat', {
    method: 'POST', headers: workerHeaders, body: JSON.stringify({}),
  });
  assert.equal(revokedHeartbeat.status, 401, 'revoked credentials must stop authenticating immediately');

  const statusAfterRevocation = await fetch(base + '/api/ainun/voice/orchestration/status', { headers: { cookie } });
  assert.equal(statusAfterRevocation.status, 200);
  const revokedStatus = await statusAfterRevocation.json() as { nodes: Array<{ id: string }> };
  assert.equal(revokedStatus.nodes.some((node) => node.id === provisioned.node.id), false,
    'revoked nodes must disappear from operational status immediately');

  process.env.AUTH_ALLOW_REGISTRATION = 'true';
  const member = auth.createUser('http-member@example.test', 'test-password-654321', 'HTTP Member');
  const memberLogin = await fetch(base + '/api/auth/login', {
    method: 'POST', headers: { 'content-type': 'application/json', origin },
    body: JSON.stringify({ email: member.email, password: 'test-password-654321' }),
  });
  assert.equal(memberLogin.status, 200);
  const memberCookie = memberLogin.headers.get('set-cookie')!.split(';', 1)[0];

  const runBenchmarkCli = (sessionToken: string) => new Promise<{ code: number | null; output: string }>((resolve, reject) => {
    const child = spawn(process.execPath, [
      '--import', 'tsx', 'scripts/queue-voice-benchmark.ts',
      'kokoro-tts', 'id-local-voice-01', 'id', 'CLI auth integration fixture',
    ], {
      cwd: originalCwd,
      env: {
        ...process.env,
        AINUN_VOICE_NODE_URL: base,
        AINUN_ADMIN_SESSION_TOKEN: sessionToken,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    child.stdout.setEncoding('utf8').on('data', (chunk: string) => { output += chunk; });
    child.stderr.setEncoding('utf8').on('data', (chunk: string) => { output += chunk; });
    child.once('error', reject);
    child.once('close', (code) => resolve({ code, output }));
  });
  const adminSessionToken = cookie.slice('lyceum_session='.length);
  const adminCli = await runBenchmarkCli(adminSessionToken);
  assert.notEqual(adminCli.code, 0, 'FREE-FIRST license gate must block real queue creation in this offline test');
  assert.match(adminCli.output, /AINUN TTS License Gate blocked queue creation/i,
    'CLI admin session must authenticate successfully and reach the server-side license gate, not fail authentication');
  const memberSessionToken = memberCookie.slice('lyceum_session='.length);
  const memberCli = await runBenchmarkCli(memberSessionToken);
  assert.match(memberCli.output, /403|forbidden|admin/i,
    'CLI member session must be denied by the admin-only benchmark queue endpoint');
  const workerCli = await runBenchmarkCli(provisioned.token);
  assert.match(workerCli.output, /AINUN_ADMIN_SESSION_TOKEN must be the 64-character local admin session token/i,
    'worker credentials must never be accepted as CLI admin sessions');

  const memberBenchmarkList = await fetch(base + '/api/ainun/voice/benchmarks', { headers: { cookie: memberCookie } });
  assert.equal(memberBenchmarkList.status, 403, 'member sessions cannot read global benchmark results');
  const memberBenchmarkAudio = await fetch(base + `/api/ainun/voice/benchmarks/audio/${benchmarkAudioName}`, { headers: { cookie: memberCookie } });
  assert.equal(memberBenchmarkAudio.status, 403, 'member sessions cannot fetch benchmark audio belonging to another user');
  const memberOrchestrationStatus = await fetch(base + '/api/ainun/voice/orchestration/status', { headers: { cookie: memberCookie } });
  assert.equal(memberOrchestrationStatus.status, 403, 'member sessions cannot read global worker and benchmark result metadata');
  const otherOwnerAssetList = await fetch(projectAssetUrl, { headers: { cookie: memberCookie } });
  assert.equal(otherOwnerAssetList.status, 404, 'another project owner cannot list 3D assets');
  const otherOwnerAssetUpload = await fetch(projectAssetUrl, {
    method: 'POST',
    headers: { cookie: memberCookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({
      filename: 'model.glb',
      dataUrl: `data:model/gltf-binary;base64,${validGlb.toString('base64')}`,
    }),
  });
  assert.equal(otherOwnerAssetUpload.status, 404, 'another project owner cannot upload 3D assets');
  const otherOwnerAssetRead = await fetch(`${projectAssetUrl}/${uploadBody.asset.id}`, { headers: { cookie: memberCookie } });
  assert.equal(otherOwnerAssetRead.status, 404, 'another project owner cannot read a 3D asset');
  const forbiddenProvision = await fetch(base + '/api/ainun/voice/nodes', {
    method: 'POST',
    headers: { cookie: memberCookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Unauthorized Node', capabilities: ['kokoro-tts'] }),
  });
  assert.equal(forbiddenProvision.status, 403, 'members cannot provision worker credentials');

  const assetDir = path.join(temporaryRoot, 'storage', 'projects', projectBody.project.id, '3d-assets');
  const orphanAssetPath = path.join(assetDir, '00000000-0000-4000-8000-000000000099.glb');
  fs.writeFileSync(orphanAssetPath, Buffer.alloc(1));
  fs.truncateSync(orphanAssetPath, 500 * 1024 * 1024);
  const uploadAfterOrphan = await fetch(projectAssetUrl, {
    method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ filename: 'quota-check.glb', dataUrl: `data:model/gltf-binary;base64,${validGlb.toString('base64')}` }),
  });
  assert.equal(uploadAfterOrphan.status, 400,
    'unreferenced crash-leftover 3D assets must count toward the project storage quota');

  console.log('HTTP local-auth tests passed: session/admin gates, one-time credentials, license-gated queue rejection, synthetic lease ownership and revocation.');
  const credentialStorePath = path.join(temporaryRoot, 'storage', 'voice-node-credentials.json');
  fs.writeFileSync(credentialStorePath, JSON.stringify({ nodes: 'corrupt' }));
  assert.throws(() => voiceAuth.listProvisionedVoiceNodes(), /credential store is malformed/i,
    'corrupt credential storage must fail closed rather than appear as an empty credential registry');
} finally {
  if (server) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
