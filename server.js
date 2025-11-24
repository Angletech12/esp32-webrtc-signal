import express from "express";
import { WebSocketServer } from "ws";
import http from "http";

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });

let clientBrowser = null;
let clientCamera = null;

wss.on("connection", ws => {
    ws.on("message", msg => {
        const data = JSON.parse(msg);

        if (data.type === "register" && data.role === "browser") {
            clientBrowser = ws;
            console.log("Browser connected");
        }

        if (data.type === "register" && data.role === "camera") {
            clientCamera = ws;
            console.log("Camera connected");
        }

        if (data.type === "offer" && clientBrowser)
            clientBrowser.send(msg);

        if (data.type === "answer" && clientCamera)
            clientCamera.send(msg);

        if (data.type === "ice" && data.to === "browser" && clientBrowser)
            clientBrowser.send(msg);

        if (data.type === "ice" && data.to === "camera" && clientCamera)
            clientCamera.send(msg);
    });

    ws.on("close", () => {
        if (ws === clientCamera) clientCamera = null;
        if (ws === clientBrowser) clientBrowser = null;
    });
});

server.listen(process.env.PORT || 3000, () =>
    console.log("Signaling server running")
);
