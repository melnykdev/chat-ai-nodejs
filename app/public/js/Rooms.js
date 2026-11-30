const roomsList = document.getElementById("roomsList");
const newRoomInput = document.getElementById("newRoomInput");
const createRoomBtn = document.getElementById("createRoomBtn");
const roomVisibility = document.getElementById("roomVisibility");
const createRoomPassword = document.getElementById("createRoomPassword");
const createPasswordContainer = document.getElementById("createPasswordContainer");
const showCreatePassword = document.getElementById("showCreatePassword");

async function loadRooms() {
    const response = await fetch("/chats");
    const rooms = await response.json();

    while (roomsList.firstChild) {
        roomsList.removeChild(roomsList.firstChild);
    }

    for (let i = 0; i < rooms.length; i++) {
        const roomCard = document.createElement("div");
        roomCard.classList.add("room-item");

        const roomName = document.createElement("h3");
        roomName.textContent = rooms[i].nameChat;

        const roomType = document.createElement("p");

        const roomPassword = document.createElement("input");
        roomPassword.type = "password";
        roomPassword.placeholder = "Contrasenya";
        roomPassword.hidden = true;
        roomPassword.classList.add("room-password");

        const showPassword = document.createElement("button");
        showPassword.type = "button";
        showPassword.classList.add("password-toggle");
        showPassword.hidden = true;

        const icon = document.createElement("span");
        icon.classList.add("material-icons");
        icon.textContent = "visibility";

        showPassword.appendChild(icon);

        const passwordWrapper = document.createElement("div");
        passwordWrapper.classList.add("password-input");

        passwordWrapper.appendChild(roomPassword);
        passwordWrapper.appendChild(showPassword);

        showPassword.addEventListener("click", function(){
            togglePassword(roomPassword, showPassword);
        });

        if (rooms[i].visibility === "private" && !rooms[i].isMember){
            roomPassword.hidden = false;
            showPassword.hidden = false;
        }

        const enterButton = document.createElement("button");
        enterButton.textContent = "Entrar";
        enterButton.classList.add("enter-button");

        enterButton.addEventListener("click", function(){
            enterRoom(rooms[i].chanelID, roomPassword.value);
        });

        const roomActions = document.createElement("div");
        roomActions.classList.add("room-actions");

        roomActions.appendChild(enterButton);

        if(rooms[i].isOwner){
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Eliminar";
            deleteButton.classList.add("delete-button");

            deleteButton.addEventListener("click", function(){
                deleteRoom(rooms[i].chanelID);
            });

            roomActions.appendChild(deleteButton);
            
        }

        if(rooms[i].visibility === "private"){
            roomType.textContent = "🔒 Sala privada";
        }else{
            roomType.textContent = "🌐 Sala publica"
        }

        roomCard.appendChild(roomName);
        roomCard.appendChild(roomType);
        roomCard.appendChild(passwordWrapper);
        roomCard.appendChild(roomActions);

        roomsList.appendChild(roomCard);
    }
}

async function createRoom() {
    const name = newRoomInput.value;
    const vis = roomVisibility.value;
    const pass = createRoomPassword.value;

    if (name == "") {
        return;
    }

    const chanelID = String(Date.now());

    const response = await fetch("/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chanelID: chanelID, nameChat: name, visibility: vis, password: pass })
    });

    const result = await response.json();

    if(result.error){
        alert(result.error);
        return;
    }

    newRoomInput.value = "";
    createRoomPassword.value = "";
    await loadRooms();
}

async function enterRoom(chanelID, pass) {
    const response = await fetch("/chats/join",{
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ chanelID: chanelID, password: pass })
    });

    const result = await response.json();

    if(result.error){
        alert(result.error);
        return;
    }

    window.location.href = "/base/chat?room=" + chanelID;
}

async function deleteRoom(chanelID){
    const response = await fetch("/chats",{
        method: "DELETE",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ chanelID: chanelID })
    });

    const result = await response.json();

    if(result.error){
        alert(result.error);
        return;
    }

    await loadRooms();
}

function updateCreatePassword(){
    if(roomVisibility.value === "private"){
        createPasswordContainer.hidden = false;
    } else{
        createPasswordContainer.hidden = true;
        createRoomPassword.value = "";
    }
}

function togglePassword(input, button){
    const icon = button.querySelector(".material-icons");

    if(input.type === "password"){
        input.type = "text";
        icon.textContent = "visibility_off";
    }else{
        input.type = "password";
        icon.textContent = "visibility";
    }
}

window.socket.on("roomCreated", function(){
    console.log("S'ha rebut l'esdeveniment roomCreated");
    loadRooms();
});

createRoomBtn.addEventListener("click", createRoom);
roomVisibility.addEventListener("change", updateCreatePassword);
showCreatePassword.addEventListener("click", function(){
    togglePassword(createRoomPassword, showCreatePassword);
});

loadRooms();