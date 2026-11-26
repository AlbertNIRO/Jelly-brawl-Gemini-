// network.js – PeerJS Multiplayer (Raum-Codes)
export class Network {
  constructor(ui) {
    this.ui = ui;
    this.peer = null;
    this.conn = null;
    this.connections = [];
    this.isHost = false;
    this.roomCode = '';
  }

  createRoom(onPlayerJoin) {
    this.isHost = true;
    this.roomCode = Math.floor(1000 + Math.random() * 9000).toString();
    this.peer = new Peer('gelee-' + this.roomCode);

    this.peer.on('open', () => {
      this.ui.showLobby(this.roomCode, true);
      this.ui.setLobbyPlayers([{ name: 'Host (Du)', color: '#9dff2e', host: true, you: true }]);
    });

    this.peer.on('connection', conn => {
      this.connections.push(conn);
      conn.on('data', data => {
        if (data.type === 'join') {
          this.ui.setLobbyPlayers([
            { name: 'Host (Du)', color: '#9dff2e', host: true, you: true },
            { name: data.name, color: data.color, host: false, you: false }
          ]);
          if (onPlayerJoin) onPlayerJoin(conn, data);
        }
      });
    });
  }

  joinRoom(code, config, onConnected) {
    this.isHost = false;
    this.roomCode = code;
    this.peer = new Peer();

    this.peer.on('open', () => {
      const conn = this.peer.connect('gelee-' + code);
      this.conn = conn;

      conn.on('open', () => {
        this.ui.showLobby(code, false);
        this.ui.setLobbyPlayers([{ name: 'Du', color: config.color, host: false, you: true }]);
        conn.send({ type: 'join', name: 'Mitspieler', color: config.color });
        if (onConnected) onConnected(conn);
      });
    });
  }
}