const userButton = document.getElementById("userButton");
const dropdown = document.querySelector(".dropdown");
const dropdownMenu = document.getElementById("dropdownMenu");

if (userButton && dropdown && dropdownMenu) {
    userButton.addEventListener("click", () => {
        dropdownMenu.classList.toggle("active");
    });

    document.addEventListener("click", (event) => {
        if (!dropdown.contains(event.target)) {
            dropdownMenu.classList.remove("active");
        }
    });
}

const themeButton = document.getElementById("themeButton");
const themeIcon = document.getElementById("themeIcon");

function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);

    if (themeIcon) {
        themeIcon.textContent = theme === "dark" ? "light_mode" : "dark_mode";
    }

    if (themeButton) {
        themeButton.setAttribute(
            "aria-label",
            theme === "dark" ? "Canviar a tema clar" : "Canviar a tema fosc"
        );
    }
}

const savedTheme = localStorage.getItem("theme") === "dark" ? "dark" : "light";
setTheme(savedTheme);

if (themeButton) {
    themeButton.addEventListener("click", () => {
        const currentTheme = document.documentElement.dataset.theme;
        setTheme(currentTheme === "dark" ? "light" : "dark");
    });
}
