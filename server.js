const express = require("express");
const fs = require("fs");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.json());
app.use(express.static("public"));

const FILE = "data.json";

function load() {
  if (!fs.existsSync(FILE)) return [];
  return JSON.parse(fs.readFileSync(FILE));
}

function save(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// =======================
// SOCKET CONNECT
// =======================
io.on("connection", (socket) => {
  console.log("User connected");

  socket.emit("update", load());
});

// =======================
// API
// =======================
app.get("/akten", (req, res) => {
  res.json(load());
});

app.post("/akten", (req, res) => {
  const data = load();
  data.push(req.body);
  save(data);

  io.emit("update", data); // 🔥 LIVE SYNC
  res.sendStatus(200);
});

app.post("/fall/:id", (req, res) => {
  const data = load();
  data[req.params.id].faelle.push(req.body);
  save(data);

  io.emit("update", data); // 🔥 LIVE SYNC
  res.sendStatus(200);
});

// =======================
http.listen(3000, () => {
  console.log("Server läuft auf http://localhost:3000");
});