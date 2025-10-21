function initInvat() {
    afiseazaInformatii();
    setupCanvas();
    setupTable();
}

function afiseazaInformatii() {
    document.getElementById("url").innerHTML = window.location.href;

    let userAgent = navigator.userAgent;
    let browser = "Necunoscut";
    if (userAgent.includes("Chrome")) browser = "Google Chrome";
    else if (userAgent.includes("Firefox")) browser = "Mozilla Firefox";
    else if (userAgent.includes("Safari") && !userAgent.includes("Chrome")) browser = "Apple Safari";
    else if (userAgent.includes("Edge")) browser = "Microsoft Edge";
    else if (userAgent.includes("MSIE") || userAgent.includes("Trident")) browser = "Internet Explorer";

    document.getElementById("browser").innerHTML = browser;

    let os = "Necunoscut";
    if (userAgent.includes("Win")) os = "Windows";
    else if (userAgent.includes("Mac")) os = "macOS";
    else if (userAgent.includes("Linux")) os = "Linux";
    else if (userAgent.includes("Android")) os = "Android";
    else if (userAgent.includes("iPhone") || userAgent.includes("iPad")) os = "iOS";

    document.getElementById("os").innerHTML = os;

    function updateDateTime() {
        let now = new Date();
        document.getElementById("dateTime").innerHTML = now.toLocaleString();
        setTimeout(updateDateTime, 1000);
    }
    updateDateTime();

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function (position) {
                let lat = position.coords.latitude.toFixed(5);
                let lon = position.coords.longitude.toFixed(5);
                document.getElementById("location").innerHTML = `📍 Lat: ${lat}, Lon: ${lon}`;
            },
            function () {
                document.getElementById("location").innerHTML = "⚠️ Locația nu este disponibilă.";
            }
        );
    } else {
        document.getElementById("location").innerHTML = "⚠️ Geolocația nu este suportată.";
    }
}

function setupCanvas() {
    const canvas = document.getElementById("canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const strokeColorPicker = document.getElementById("strokeColor");
    const fillColorPicker = document.getElementById("fillColor");

    let startX, startY;
    let isFirstClick = true;

    canvas.addEventListener("click", function (event) {
        let rect = canvas.getBoundingClientRect();
        let x = event.clientX - rect.left;
        let y = event.clientY - rect.top;

        if (isFirstClick) {
            startX = x;
            startY = y;
            isFirstClick = false;
        } else {
            let width = x - startX;
            let height = y - startY;

            ctx.fillStyle = fillColorPicker.value;
            ctx.strokeStyle = strokeColorPicker.value;

            ctx.fillRect(startX, startY, width, height);
            ctx.strokeRect(startX, startY, width, height);

            isFirstClick = true;
        }
    });
}

function setupTable() {
    window.addRow = function () {
        let table = document.getElementById("tabelulMeu");
        let rowPosition = parseInt(document.getElementById("rowPosition").value);
        let bgColor = document.getElementById("bgColor").value;

        if (isNaN(rowPosition) || rowPosition < 0 || rowPosition > table.rows.length) {
            alert("Poziția rândului este invalidă!");
            return;
        }

        let newRow = table.insertRow(rowPosition);

        for (let i = 0; i < table.rows[0].cells.length; i++) {
            let newCell = newRow.insertCell(i);
            newCell.innerHTML = "Nouă celulă";
            newCell.style.backgroundColor = bgColor;
        }
    }

    window.addColumn = function () {
        let table = document.getElementById("tabelulMeu");
        let colPosition = parseInt(document.getElementById("colPosition").value);
        let bgColor = document.getElementById("bgColor").value;

        if (isNaN(colPosition) || colPosition < 0 || colPosition > table.rows[0].cells.length) {
            alert("Poziția coloanei este invalidă!");
            return;
        }

        for (let i = 0; i < table.rows.length; i++) {
            let newCell = table.rows[i].insertCell(colPosition);
            newCell.innerHTML = "Nouă celulă";
            newCell.style.backgroundColor = bgColor;
        }
    }
}

function initInregistrare() {
    if (window._formularInregistrareAtasat) return;
    window._formularInregistrareAtasat = true;

    console.log("initInregistrare a fost apelată");

    setTimeout(() => {
        const formular = document.getElementById("form-inregistrare");
        if (!formular) {
            console.error("❌ Formularul NU a fost găsit!");
            return;
        }

        console.log("✅ Formularul a fost găsit și e gata de utilizare!");

        formular.addEventListener("submit", function (event) {
            event.preventDefault();

            const formData = new FormData(formular);
            const dateUtilizator = {
                utilizator: formData.get("nume"),
                parola: formData.get("parola")
            };

            fetch("/api/utilizatori", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dateUtilizator)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Eroare la înregistrare!");
                }
                return response.text();
            })
            .then(data => {
                alert("✅ Utilizator înregistrat cu succes!");
                console.log(data);
            })
            .catch(err => {
                console.error("Eroare:", err);
                alert("⚠️ A apărut o eroare la înregistrare!");
            });
        });
    }, 100);
}


function initVerificare() {
    console.log("initVerificare a fost apelată");

    setTimeout(() => {
        const form = document.getElementById("form-verificare");
        const rezultat = document.getElementById("rezultat");

        if (!form) {
            console.error("❌ Formularul nu a fost găsit!");
            return;
        }

        form.addEventListener("submit", function (e) {
            e.preventDefault();

            const nume = document.getElementById("nume").value.trim();
            const parola = document.getElementById("parola").value.trim();

            fetch("continut/resurse/utilizatori.json")
                .then(response => {
                    if (!response.ok) throw new Error("Eroare la încărcarea fișierului JSON!");
                    return response.text();
                })
                .then(text => {
                    const utilizatori = JSON.parse(text);
                    const gasit = utilizatori.find(u => u.utilizator === nume && u.parola === parola);

                    if (gasit) {
                        rezultat.innerText = "✅ Utilizator valid!";
                        rezultat.style.color = "green";
                    } else {
                        rezultat.innerText = "❌ Nume sau parolă greșite!";
                        rezultat.style.color = "red";
                    }
                })
                .catch(err => {
                    console.error("Eroare:", err);
                    rezultat.innerText = "⚠️ Eroare la verificare.";
                    rezultat.style.color = "orange";
                });
        });
    }, 100);
}
