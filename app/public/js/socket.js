window.socket = io();

document.addEventListener("DOMContentLoaded", () => {

    socket.on("connect", () => {
        console.log("Connectat al servidor Socket.IO");
    });

    socket.on("connected", (data) => {
            alert(data.msg);
        });
});