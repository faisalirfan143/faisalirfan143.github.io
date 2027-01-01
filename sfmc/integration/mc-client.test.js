'use strict';
/* Runs against a fake Marketing Cloud, so no org or credentials are needed.
   node --test sfmc/integration/mc-client.test.js */
const test = require('node:test');
const assert = require('node:assert/strict');
const { MarketingCloud } = require('./mc-client.js');

function setup(replies) {
  const calls = [], waits = [];
  let logins = 0;
  const reply = (status, body) => ({
    ok: status < 400, status,
    json: async () => body,
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body))
  });
  const mc = new MarketingCloud({
    subdomain: 'demo', clientId: 'id', clientSecret: 'secret', accountId: 1,
    wait: async (ms) => { waits.push(ms); },
    fetchFn: async (url, options) => {
      if (url.endsWith('/v2/token')) {
        logins++;
        return reply(200, { access_token: `t${logins}`, expires_in: 1079,
          rest_instance_url: 'https://rest.test/', soap_instance_url: 'https://soap.test/' });
      }
      calls.push({ url, ...options });
      return reply(...replies.shift());
    }
  });
  return { mc, calls, waits, logins: () => logins };
}

test('the token is reused between calls', async () => {
  const s = setup([[200, {}], [200, {}]]);
  await s.mc.importStatus('a'); await s.mc.importStatus('b');
  assert.equal(s.logins(), 1);
});

test('an expired token is renewed once and the call repeated', async () => {
  const s = setup([[401, ''], [200, { ok: 1 }]]);
  assert.deepEqual(await s.mc.importStatus('a'), { ok: 1 });
  assert.equal(s.calls[1].headers.Authorization, 'Bearer t2');
});

test('a second 401 stops instead of looping', async () => {
  const s = setup([[401, ''], [401, 'no scope']]);
  await assert.rejects(s.mc.importStatus('a'), /HTTP 401/);
});

test('rows are upserted in batches', async () => {
  const s = setup([[202, { requestId: 'r1' }], [202, { requestId: 'r2' }]]);
  assert.deepEqual(await s.mc.upsertRows('My DE', [{ a: 1 }, { a: 2 }, { a: 3 }], 2), ['r1', 'r2']);
  assert.equal(s.calls[0].url, 'https://rest.test/data/v1/async/dataextensions/key:My%20DE/rows');
  assert.equal(JSON.parse(s.calls[1].body).items.length, 1);
});

test('an upsert backs off when rate limited', async () => {
  const s = setup([[429, ''], [503, ''], [202, { requestId: 'r' }]]);
  await s.mc.upsertRows('DE', [{ a: 1 }]);
  assert.deepEqual(s.waits, [1000, 2000]);
});

test('a journey event is not repeated after a server error', async () => {
  const s = setup([[500, 'boom']]);
  await assert.rejects(s.mc.fireEvent('Evt', 'c1', {}), /HTTP 500/);
  assert.equal(s.calls.length, 1);
});

test('a bad request fails at once', async () => {
  const s = setup([[400, 'bad field']]);
  await assert.rejects(s.mc.upsertRows('DE', [{}]), /bad field/);
  assert.equal(s.waits.length, 0);
});

test('an SMS carries the source record key', async () => {
  const s = setup([[202, { requestId: 'r' }]]);
  await s.mc.sendMessage('sms', 'enquiry', 'enquiry-1042', { contactKey: 'c1', to: '966500000000' });
  assert.equal(s.calls[0].url, 'https://rest.test/messaging/v1/sms/messages/enquiry-1042');
  assert.equal(JSON.parse(s.calls[0].body).recipient.contactKey, 'c1');
});

const page = (status, id, email) => `<RetrieveResponseMsg><OverallStatus>${status}</OverallStatus>
<RequestID>${id}</RequestID><Results xsi:type="DataExtensionObject"><Properties>
<Property><Name>Email</Name><Value>${email}</Value></Property></Properties></Results></RetrieveResponseMsg>`;

test('SOAP retrieve follows every page and decodes XML', async () => {
  const s = setup([[200, page('MoreDataAvailable', 'p1', 'a&amp;b@x.test')], [200, page('OK', 'p2', 'c@x.test')]]);
  assert.deepEqual(await s.mc.retrieveRows('DE', ['Email']), [{ Email: 'a&b@x.test' }, { Email: 'c@x.test' }]);
  assert.match(s.calls[1].body, /<ContinueRequest>p1</);
});

test('a SOAP error inside HTTP 200 is raised', async () => {
  const s = setup([[200, page('Error: key not found', 'x', '')]]);
  await assert.rejects(s.mc.retrieveRows('DE', ['Email']), /key not found/);
});
