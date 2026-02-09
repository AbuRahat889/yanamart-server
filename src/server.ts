import { Server } from "http";
import app from "./app"; 
import config from "./config";
import seedSuperAdmin from "./app/seedSuperAdmin";
import socketConnect from "./app/socket/socket";

const port = config.port || 5001;
 

async function main() {
  const server: Server = app.listen(port, () => {
    console.log("Sever is running on port ", port);
    seedSuperAdmin();
  });
 

  // Initialize WebSocket server
  socketConnect(server);

  const exitHandler = () => {
    if (server) {
      server.close(() => {
        console.info("Server closed!");
      });
    }
    process.exit(1);
  };

  process.on("uncaughtException", (error) => {
    console.log(error);
    exitHandler();
  });

  process.on("unhandledRejection", (error) => {
    console.log(error);
    exitHandler();
  });
}

main();
