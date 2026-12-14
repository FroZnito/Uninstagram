/**
 * Direct messages of the fake Instagram: the three GraphQL operations of the web
 * messenger (open a thread, older messages, unsend), with the fields, ids and
 * traps seen on the real site. Used by the playground and by the tests.
 */

export interface FakeMessage {
  id: string;
  /** Messaging id of the sender (not the account id). */
  senderFbid: string;
  /** Account id of the sender. */
  senderId: string;
  time: number;
  typename: string;
  contentType: string;
  text: string | null;
  content?: Record<string, unknown>;
  /** View-once / disappearing messages: hidden by the web page. */
  expires?: number;
  /** Already unsent, kept as a tombstone. */
  tombstone?: string;
}

export interface FakeThread {
  /** Number in /direct/t/<key>/. */
  key: string;
  /** Short id used to list messages. */
  fbid: string;
  /** Long id needed to unsend. */
  longId: string;
  isGroup: boolean;
  title: string | null;
  users: { id: string; fbid: string; username: string; full_name: string }[];
  /** Newest first. */
  messages: FakeMessage[];
  /** Older pages that never end properly (has_next_page without a cursor). */
  brokenPaging?: boolean;
}

/**
 * What an unsend does:
 *  - ok: removed, confirmed;
 *  - keep: answered without confirming, the message stays;
 *  - unconfirmed: removed, but the answer does not say so;
 *  - lost: removed, but the connection drops before the answer;
 *  - limit: "Rate limit exceeded" (HTTP 200, code 1675004);
 *  - limit429: HTTP 429;
 *  - refuse: content unavailable (1357031), the message stays;
 *  - blocked: feedback_required;
 *  - stale: the page tokens are refused.
 */
export type UnsendResult = 'ok' | 'keep' | 'unconfirmed' | 'lost' | 'limit' | 'limit429' | 'refuse' | 'blocked' | 'stale';

export interface DirectOptions {
  onUnsend?: (messageId: string, attempt: number) => UnsendResult;
  /** GraphQL documents the server knows (default: the current ones). */
  docs?: Partial<Record<'detail' | 'list' | 'unsend', string[]>>;
  /** Changes a thread answer, to test odd ones. */
  patchThread?: (thread: any) => void;
}

const DOCS = {
  detail: ['29251507271144508'],
  list: ['40498074069838002'],
  unsend: ['26948700068153789'],
};
const PAGE = 20;

export const ME_FBID = '17840000000000001';

export function createFakeDirect(me: { pk: string; username: string; full_name: string }, opts: DirectOptions = {}) {
  let seq = 0;
  let unsendCalls = 0;
  const attempts = new Map<string, number>();
  const threads: FakeThread[] = [];
  /** Every unsend request received: [message id, thread id]. */
  const unsent: [string, string][] = [];

  const message = (over: Partial<FakeMessage> & { mine?: boolean; from?: FakeThread['users'][number] }): FakeMessage => {
    const { mine = true, from, ...rest } = over;
    return {
      id: `mid.$cAAfake${String(++seq).padStart(6, '0')}`,
      senderFbid: mine ? ME_FBID : from?.fbid ?? '0',
      senderId: mine ? me.pk : from?.id ?? '0',
      time: Date.now() - seq * 3_600_000,
      typename: 'SlideMessageText',
      contentType: 'TEXT',
      text: `message ${seq}`,
      ...rest,
    };
  };

  function addThread(key: string, people: string[], messages: (t: FakeThread) => FakeMessage[], over: Partial<FakeThread> = {}): FakeThread {
    const users = people.map((username, i) => ({
      id: String(9_100_000_000 + threads.length * 50 + i),
      // One-to-one: the number in the address is the other person's messaging id.
      fbid: people.length === 1 ? key : `1784100000000${threads.length}${i}`,
      username,
      full_name: username.replace(/[._]/g, ' '),
    }));
    const thread: FakeThread = {
      key,
      fbid: people.length === 1 ? `90000000000${key}` : key,
      longId: `3402823668418${String(threads.length).padStart(4, '0')}${'0'.repeat(22)}`,
      isGroup: people.length > 1,
      title: people.length > 1 ? 'Week-end 🏔️' : null,
      users,
      messages: [],
      ...over,
    };
    thread.messages = messages(thread).sort((a, z) => z.time - a.time);
    threads.push(thread);
    return thread;
  }

  // ---- answers ---------------------------------------------------------------------------

  const answer = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'text/javascript; charset=utf-8' } });
  const failure = (code: number, text: string) => answer({ data: null, errors: [{ message: text, severity: 'CRITICAL', code }], extensions: { is_final: true } });
  const html = () => new Response('<!DOCTYPE html><html><body>Instagram</body></html>', { headers: { 'content-type': 'text/html; charset=utf-8' } });

  const nodeOf = (m: FakeMessage, t: FakeThread) => ({
    __typename: 'SlideMessage',
    id: m.id,
    message_id: m.id,
    sender_fbid: m.senderFbid,
    sender: { id: m.senderFbid, igid: m.senderId },
    thread_fbid: t.fbid,
    timestamp_ms: String(m.time),
    content_type: m.contentType,
    text_body: m.typename === 'SlideMessageText' ? m.text : null,
    tombstone_reason: m.tombstone ?? null,
    expiration_timestamp_ms: null,
    view_expiration_timestamp_ms: m.expires ? String(m.expires) : null,
    // Someone else's message quoted inside mine, or the other way round: must never decide who wrote it.
    replied_to_message: { message_id: 'mid.$quoted', sender_fbid: t.users[0]?.fbid ?? '0', sender: { igid: t.users[0]?.id ?? '0' } },
    content: { __typename: m.typename, ...(m.text !== null && m.typename === 'SlideMessageText' ? { text_body: m.text } : {}), ...m.content },
  });

  function connection(t: FakeThread, after: string | null) {
    // A cursor means "older than this moment", so it survives unsends.
    const older = after ? t.messages.filter(m => m.time < Number(after)) : t.messages;
    const rows = older.slice(0, PAGE);
    const more = older.length > rows.length;
    return {
      edges: rows.map(m => ({ node: nodeOf(m, t), cursor: String(m.time) })),
      page_info: {
        has_next_page: more,
        has_previous_page: false,
        start_cursor: null,
        end_cursor: more && !t.brokenPaging ? String(rows[rows.length - 1].time) : null,
      },
    };
  }

  function detail(vars: any) {
    const t = threads.find(x => x.key === vars.thread_fbid || x.fbid === vars.thread_fbid);
    if (!t) return answer({ data: { get_slide_thread_nullable: null }, extensions: { is_final: true } });
    const thread = {
      id: t.fbid,
      thread_key: t.key,
      thread_fbid: t.fbid,
      thread_id: t.longId,
      thread_title: t.title,
      is_group: t.isGroup,
      viewer_id: me.pk,
      viewer: { id: me.pk, interop_messaging_user_fbid: ME_FBID, username: me.username, full_name: me.full_name, profile_pic_url: 'https://scontent-cdg4-1.cdninstagram.com/v/me.jpg' },
      users: t.users.map(u => ({ id: u.id, interop_messaging_user_fbid: u.fbid, username: u.username, full_name: u.full_name })),
      slide_messages: connection(t, null),
    };
    opts.patchThread?.(thread);
    return answer({ data: { get_slide_thread_nullable: { as_ig_direct_thread: thread } }, extensions: { is_final: true } });
  }

  function list(vars: any) {
    const t = threads.find(x => x.fbid === vars.id);
    if (!t) return answer({ data: { fetch__SlideThread: null } });
    return answer({ data: { fetch__SlideThread: { as_ig_direct_thread: { id: t.fbid, slide_messages: connection(t, vars.after) } } }, extensions: { is_final: true } });
  }

  function unsend(vars: any): Response {
    const id = String(vars.message_id);
    const threadId = String(vars.send_data?.thread_id);
    unsent.push([id, threadId]);
    unsendCalls++;
    const attempt = (attempts.get(id) ?? 0) + 1;
    attempts.set(id, attempt);
    const t = threads.find(x => x.longId === threadId);
    const result = opts.onUnsend?.(id, attempt) ?? 'ok';
    const drop = () => {
      if (t) t.messages = t.messages.filter(m => m.id !== id);
    };
    const said = (v: boolean | null) => answer({ data: { direct_unsend_message: v }, extensions: { is_final: true } });
    switch (result) {
      case 'limit': return failure(1675004, 'Rate limit exceeded');
      case 'limit429': return new Response('', { status: 429, headers: { 'retry-after': '30' } });
      case 'refuse': return failure(1357031, 'This content is no longer available');
      case 'blocked': return answer({ message: 'feedback_required', spam: true, status: 'fail' }, 400);
      case 'stale': return html();
      case 'keep': return said(null);
      case 'unconfirmed': drop(); return said(null);
      case 'lost': drop(); throw new TypeError('Failed to fetch');
    }
    const known = t?.messages.find(m => m.id === id);
    // Like the real server: nothing happens for a wrong thread or someone else's message.
    if (!known || known.senderFbid !== ME_FBID) return said(null);
    drop();
    return said(true);
  }

  function handle(body: URLSearchParams): Response {
    // A request without a valid token gets the page itself, under HTTP 200.
    if (!body.get('fb_dtsg') || body.get('fb_dtsg') === 'expired') return html();
    const doc = body.get('doc_id') ?? '';
    const vars = JSON.parse(body.get('variables') || '{}');
    const docs = { ...DOCS, ...opts.docs };
    if (docs.detail.includes(doc)) return detail(vars);
    if (docs.list.includes(doc)) return list(vars);
    if (docs.unsend.includes(doc)) return unsend(vars);
    return failure(1675002, `The GraphQL document with ID ${doc} was not found.`);
  }

  return { threads, unsent, message, addThread, handle, get unsendCalls() { return unsendCalls; } };
}

/** The sample conversations of the playground and of the tests. */
export function seedThreads(direct: ReturnType<typeof createFakeDirect>) {
  const texts = ['salut !', 'tu fais quoi ce soir ?', 'mdr', 'regarde ça', 'ok', 'à plus 👋'];
  const HOUR = 3_600_000;
  const now = Date.now();
  direct.addThread('1001', ['tom_travel'], t => [
    ...Array.from({ length: 45 }, (_, i) => direct.message({
      mine: i % 3 !== 0, from: t.users[0], text: texts[i % texts.length], time: now - (45 - i) * 9 * HOUR,
    })),
    // Seen on the real site: notices "sent" by me that are not messages.
    direct.message({ typename: 'SlideMessageAdminText', contentType: 'TEXT', text: 'You named the group', time: now - 30 * HOUR - 1 }),
    direct.message({ typename: 'SlideMessageAdminText', contentType: 'IG_VIDEO_CALL_XMAT', text: null, time: now - 60 * HOUR - 1 }),
    direct.message({ typename: 'SlideMessageRavenImageContent', contentType: 'RAVEN_IMAGE', text: null, expires: now - HOUR, time: now - 90 * HOUR - 1 }),
    direct.message({
      typename: 'SlideMessageXMAContent', contentType: 'XMA_REEL_SHARE', text: null, time: now - 40 * HOUR - 1,
      content: { xma_text_body: '', xma: { __typename: 'SlideMessagePortraitXMA', header_title_text: 'nasa', caption_body_text: 'Une galaxie', target_url: 'https://www.instagram.com/reel/ABC123/?id=1' } },
    }),
    direct.message({ typename: 'SlideMessageImageContent', contentType: 'IMAGES', text: null, time: now - 41 * HOUR - 1, content: { attachments: [{ preview_cdn_url: 'https://scontent-cdg4-1.cdninstagram.com/v/p.jpg' }] } }),
  ]);
  direct.addThread('1002', ['lea.photo'], t => Array.from({ length: 12 }, (_, i) => direct.message({
    mine: i % 3 !== 0, from: t.users[0], text: texts[i % texts.length], time: now - (12 - i) * 30 * HOUR,
  })));
}
