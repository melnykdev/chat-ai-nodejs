//io.js
const socketPort =  2000;
const { Server } = require("socket.io");
const webServer = require("http").createServer();

webServer.listen(socketPort, (err, res) => {
  if (err) console.log(`ERROR: Connecting APP ${err}`);
  else console.log(`Server is running on port ${socketPort}`);
});

const io = new Server(webServer, {
    cors: {
      origin: "http://localhost:3000", //Esta será la dirección de vuestra web
    },
  });