const sendbutton = document.getElementById("sendButton");
const messagesDiv = document.getElementById("messagesDiv");
const messageinput = document.getElementById("message-input");
const iaCheck = document.getElementById("ia-checkbox");
const botStatus = document.getElementById("botStatus");
const botError = document.getElementById("botError");
const myUserId = document.body.dataset.userId;
const usrstatus = document.getElementById("partnerStatus");

let roomMembers = [];
let onlineUsers = [];

const roomId = new URLSearchParams(location.search).get("room");

if (!roomId) {
    window.location.href = "/base/chats";
}

if (window.socket.connected) {
    window.socket.emit("joinRoom", roomId);
}

window.socket.on("connect", function() {
    window.socket.emit("joinRoom", roomId);
});

window.socket.on("newMessage", function() {
    getMessages();
});

window.socket.on("botTyping", function(isTyping) {
    if (isTyping) {
        botStatus.textContent = "La IA esta escribiendo...";
    } else {
        botStatus.textContent = "";
    }
});

window.socket.on("botError", function(message) {
    botError.textContent = message;
    setTimeout(function() {
        botError.textContent = "";
    }, 5000);
});

async function usrStatus() {
    if (!usrstatus) return;

    if (roomMembers.length === 0) {
        usrstatus.textContent = "Només tu a la sala";
        return;
    }

    const statusList = roomMembers.map(member => {
        return onlineUsers.includes(member) ? `En línia: ${member}` : `Fora de línia: ${member}`;
    });

    usrstatus.textContent = statusList.join(" | ");
}
window.socket.on("onlineUsers", function(users) {
    onlineUsers = users;
    usrStatus();
});

window.socket.on("roomInfo", function(data) {
    if (data.roomMembers) {
        roomMembers = data.roomMembers;
    }
    onlineUsers = data.onlineUsers;
    usrStatus();
});

async function getMessages() {
    const response = await fetch("/messages/" + roomId);
    const messages = await response.json();

    while (messagesDiv.firstChild) {
        messagesDiv.removeChild(messagesDiv.firstChild);
    }

    for (let i = 0; i < messages.length; i++) {
        const div = document.createElement("div");
        div.classList.add("msg");
        if (messages[i].type == "IA") {
            div.classList.add("msg-ia");
        } else if (messages[i].userID == myUserId) {
            div.classList.add("msg-own");
        } else {
            div.classList.add("msg-other");
        }

        const p = document.createElement("p");
        p.textContent = messages[i].userName + ": " + messages[i].message;
        div.appendChild(p);

        const time = document.createElement("span");
        const messageDate = new Date(messages[i].Timestamp);
        const today = new Date();

        if (messageDate.toDateString() === today.toDateString()) {
            time.textContent = messageDate.toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit'
            });
        } else {
            time.textContent = messageDate.toLocaleDateString('es-ES') + ", " +
                messageDate.toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit'
                });
        }

        time.classList.add("msg-time");

        div.appendChild(time);
        messagesDiv.appendChild(div);
    }

    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}


async function sendMessage() {
    const text = messageinput.value.trim();

    if (text == "") {
        return;
    }

    sendbutton.disabled = true;
    botError.textContent = "";

    try{
        const response = await fetch("/messages/" + roomId, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: text, askAI: iaCheck.checked })
        });
        
        const result = await response.json();
    } finally {
        sendbutton.disabled = false;
    }

    messageinput.value = "";
    iaCheck.checked = false;

    window.socket.emit("sendMessage", { chanelID: roomId });

    getMessages();
}

sendbutton.addEventListener("click", sendMessage);

messageinput.addEventListener("keydown", function(e) {
    if (e.key == "Enter") {
        e.preventDefault();
        sendMessage();
    }
});

getMessages();