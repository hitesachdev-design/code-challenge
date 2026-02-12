import { io } from "socket.io-client";
import CONFIG from "./config";

export const socket = io(CONFIG.SOCKET_ENDPOINT, {
  autoConnect: false,
});
