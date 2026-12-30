export class Room {
  constructor(state) { this.state = state; }
  async fetch(req) {
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.state.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, msg) {
    for (const peer of this.state.getWebSockets()) {
      if (peer !== ws) { try { peer.send(msg); } catch (e) {} }
    }
  }
  async webSocketClose(ws) { try { ws.close(); } catch (e) {} }
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const room = (url.searchParams.get('room') || '0000').replace(/\D/g, '').slice(0, 4) || '0000';
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('ok');
    const id = env.ROOM.idFromName(room);
    return env.ROOM.get(id).fetch(req);
  }
};
