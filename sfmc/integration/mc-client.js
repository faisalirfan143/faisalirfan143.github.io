/*
  ==========================================================================
  NORTHWIND LEARNING | MARKETING CLOUD REST + SOAP CLIENT
  Author: Faisal Irfan | github.com/faisal8143
  ==========================================================================
  Connects an external system (website, CRM middleware, order system) to
  Marketing Cloud Engagement. Node 18+, no dependencies.

    token()          OAuth 2.0 client credentials, cached until near expiry
    upsertRows()     REST: async upsert into a Data Extension, in batches
    fireEvent()      REST: put a contact into a Journey Builder entry event
    sendMessage()    REST: one transactional email or SMS
    retrieveRows()   SOAP: read a Data Extension, following every page

  Runs server side only. The client secret must never reach a browser or a
  CloudPage, so pass it in from an environment variable.
  Tests: node --test sfmc/integration/mc-client.test.js
*/
'use strict';

const RETRYABLE = new Set([429, 500, 502, 503, 504]);

const xml = (v) => String(v).replace(/[<>&"']/g, (c) => (
  { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
const unxml = (v) => v.replace(/&(lt|gt|quot|apos|amp);/g, (_, n) => (
  { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' }[n]));
const tag = (s, name) => {
  const m = s.match(new RegExp(`<(?:\\w+:)?${name}[^>]*>([\\s\\S]*?)</(?:\\w+:)?${name}>`));
  return m ? unxml(m[1]) : '';
};

class MarketingCloud {
  constructor({ subdomain, clientId, clientSecret, accountId, fetchFn = fetch, wait }) {
    Object.assign(this, { subdomain, clientId, clientSecret, accountId, fetchFn });
    this.wait = wait || ((ms) => new Promise((r) => setTimeout(r, ms)));
    this.auth = null;
  }

  async token() {
    if (this.auth && Date.now() < this.auth.expiresAt) return this.auth;
    const res = await this.fetchFn(
      `https://${this.subdomain}.auth.marketingcloudapis.com/v2/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grant_type: 'client_credentials',
          client_id: this.clientId,
          client_secret: this.clientSecret,
          account_id: this.accountId          // the business unit (MID)
        })
      });
    if (!res.ok) throw new Error(`Auth failed: HTTP ${res.status}`);
    const t = await res.json();
    this.auth = {
      token: t.access_token,
      rest: t.rest_instance_url.replace(/\/$/, ''),
      soap: t.soap_instance_url.replace(/\/$/, ''),
      expiresAt: Date.now() + (t.expires_in - 60) * 1000   // renew a minute early
    };
    return this.auth;
  }

  // One retry policy for every call. A 401 renews the token once; rate limits
  // and server errors back off. Any other 4xx is our mistake, so it fails now.
  // `repeatable: false` marks calls where a repeat could act on a person twice.
  async request(build, { repeatable = true } = {}) {
    let renewed = false;
    for (let attempt = 0; ; attempt++) {
      const auth = await this.token();
      const { url, options } = build(auth);
      const res = await this.fetchFn(url, options);
      if (res.ok) return res;
      if (res.status === 401 && !renewed) { renewed = true; this.auth = null; continue; }
      const safe = repeatable || res.status === 429;
      if (RETRYABLE.has(res.status) && safe && attempt < 3) {
        await this.wait(2 ** attempt * 1000);
        continue;
      }
      throw new Error(`HTTP ${res.status} from ${url}: ${(await res.text()).slice(0, 500)}`);
    }
  }

  async rest(method, path, body, opts) {
    const res = await this.request((auth) => ({
      url: auth.rest + path,
      options: {
        method,
        headers: { Authorization: `Bearer ${auth.token}`, 'Content-Type': 'application/json' },
        body: body && JSON.stringify(body)
      }
    }), opts);
    return res.json();
  }

  // An upsert is safe to repeat: the same key writes the same row.
  // Accepted is not the same as written, so the request IDs are returned
  // and importStatus() is checked before anything depends on the rows.
  async upsertRows(deKey, rows, batchSize = 1000) {
    const requestIds = [];
    for (let i = 0; i < rows.length; i += batchSize) {
      const r = await this.rest('PUT',
        `/data/v1/async/dataextensions/key:${encodeURIComponent(deKey)}/rows`,
        { items: rows.slice(i, i + batchSize) });
      requestIds.push(r.requestId);
    }
    return requestIds;
  }

  importStatus(requestId) {
    return this.rest('GET', `/data/v1/async/${requestId}/status`);
  }

  // Not repeated after a 5xx: the first call may have worked, and a second
  // one could enter the same person into the journey twice.
  fireEvent(eventDefinitionKey, contactKey, data) {
    return this.rest('POST', '/interaction/v1/events', {
      ContactKey: contactKey,
      EventDefinitionKey: eventDefinitionKey,
      Data: data
    }, { repeatable: false });
  }

  // messageKey comes from the source record (for example "enquiry-1042"), so
  // a repeated call reuses the key and can be traced back to that record.
  sendMessage(channel, definitionKey, messageKey, { contactKey, to, attributes = {} }) {
    if (!['email', 'sms'].includes(channel)) throw new Error(`Unsupported channel: ${channel}`);
    return this.rest('POST',
      `/messaging/v1/${channel}/messages/${encodeURIComponent(messageKey)}`,
      { definitionKey, recipient: { contactKey, to, attributes } },
      { repeatable: false });
  }

  async retrieveRows(deKey, fields) {
    const rows = [];
    let continueId = null;
    do {
      const res = await this.request((auth) => ({
        url: `${auth.soap}/Service.asmx`,
        options: {
          method: 'POST',
          headers: { 'Content-Type': 'text/xml; charset=utf-8', SOAPAction: 'Retrieve' },
          body: `<?xml version="1.0" encoding="UTF-8"?>
<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/">
  <s:Header><fueloauth xmlns="http://exacttarget.com">${xml(auth.token)}</fueloauth></s:Header>
  <s:Body>
    <RetrieveRequestMsg xmlns="http://exacttarget.com/wsdl/partnerAPI">
      <RetrieveRequest>
        <ObjectType>DataExtensionObject[${xml(deKey)}]</ObjectType>
        ${fields.map((f) => `<Properties>${xml(f)}</Properties>`).join('')}
        ${continueId ? `<ContinueRequest>${xml(continueId)}</ContinueRequest>` : ''}
      </RetrieveRequest>
    </RetrieveRequestMsg>
  </s:Body>
</s:Envelope>`
        }
      }));
      const body = await res.text();
      const status = tag(body, 'OverallStatus');
      // SOAP can report a failure inside an HTTP 200, so read the status too.
      if (status !== 'OK' && status !== 'MoreDataAvailable') {
        throw new Error(`SOAP Retrieve failed: ${status || 'no status returned'}`);
      }
      for (const [result] of body.matchAll(/<Results[\s\S]*?<\/Results>/g)) {
        const row = {};
        for (const [p] of result.matchAll(/<Property>[\s\S]*?<\/Property>/g)) {
          row[tag(p, 'Name')] = tag(p, 'Value');
        }
        rows.push(row);
      }
      continueId = status === 'MoreDataAvailable' ? tag(body, 'RequestID') : null;
    } while (continueId);
    return rows;
  }
}

module.exports = { MarketingCloud };
