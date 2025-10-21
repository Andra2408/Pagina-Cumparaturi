class Stocare {
    async adauga() {}
    async incarca() {}
}

class StocareLocalStorage extends Stocare {
    async adauga(produs) {
        const produse = JSON.parse(localStorage.getItem("produse")) || [];
        produse.push(produs);
        localStorage.setItem("produse", JSON.stringify(produse));
    }

    async incarca() {
        return JSON.parse(localStorage.getItem("produse")) || [];
    }
}

class StocareIndexedDB extends Stocare {
    constructor() {
        super();
        this.db = null;

        const request = indexedDB.open("DB_Cumparaturi", 1);
        request.onsuccess = (e) => {
            this.db = e.target.result;
            incarcaSiAfiseaza();
        };
        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            db.createObjectStore("produse", { keyPath: "id" });
        };
    }

    async adauga(produs) {
        return new Promise((resolve, reject) => {
            const tranzactie = this.db.transaction(["produse"], "readwrite");
            const store = tranzactie.objectStore("produse");
            store.add(produs);
            tranzactie.oncomplete = () => resolve();
            tranzactie.onerror = () => reject("❌ Eroare la adăugare în IndexedDB");
        });
    }

    async incarca() {
        return new Promise((resolve, reject) => {
            const tranzactie = this.db.transaction(["produse"], "readonly");
            const store = tranzactie.objectStore("produse");
            const cerere = store.getAll();
            cerere.onsuccess = () => resolve(cerere.result);
            cerere.onerror = () => reject("❌ Eroare la citire din IndexedDB");
        });
    }
}

class Produs {
    constructor(id, nume, cantitate) {
        this.id = id;
        this.nume = nume;
        this.cantitate = cantitate;
    }
}

let controller = null;

const form = document.getElementById("form-cumparaturi");
const tabel = document.getElementById("tabel-cumparaturi");
const selector = document.getElementById("modStocare");

const alegeStocare = () => {
    if (selector.value === "indexedDB") {
        controller = new StocareIndexedDB();
    } else {
        controller = new StocareLocalStorage();
        incarcaSiAfiseaza();
    }
};

const incarcaSiAfiseaza = async () => {
    if (!controller) return;
    const produse = await controller.incarca();
    tabel.innerHTML = "";
    produse.forEach((produs, index) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${produs.nume}</td>
            <td>${produs.cantitate}</td>
        `;
        tabel.appendChild(tr);
    });
};

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nume = document.getElementById("nume").value.trim();
    const cantitate = document.getElementById("cantitate").value.trim();

    if (!nume || !cantitate || !controller) return;

    const produse = await controller.incarca();
    const produs = new Produs(produse.length + 1, nume, cantitate);

    await controller.adauga(produs);
    form.reset();
    incarcaSiAfiseaza();
});

selector.addEventListener("change", () => {
    alegeStocare();
});

window.onload = () => {
    alegeStocare();
};
