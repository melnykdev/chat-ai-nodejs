const loginForm = document.getElementById('loginForm');
const message = document.getElementById('message');

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const userName = document.getElementById('userName').value;
    const password = document.getElementById('password').value;

    if (userName === '' || password === '') {
        if (message){
            message.textContent = 'Omple tots els camps';
            message.className = 'error';
        }
        return;
    }

    try {
        const login = await fetch('/base/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userName, password })
        });
        
        const ver = await login.json();

        if (ver.error) {
            if (message) {
                message.textContent = ver.error; 
                message.className = 'error';
            }
        } else {
            window.location.href = '/base/chats';
        }
    } catch(err){
        console.error('Error login', err);
        if (message) {
            message.textContent = 'Error de connexió amb el servidor';
            message.className = 'error';
        }
    }
});