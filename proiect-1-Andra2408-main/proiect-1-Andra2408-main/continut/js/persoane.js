function incarcaPersoane() {
    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4 && this.status == 200) {
            var xml = this.responseXML;
            var persoane = xml.getElementsByTagName("persoana");
            var tabel = "<table border='1'><tr><th>Nume</th><th>Vârstă</th><th>Adresa</th></tr>";

            for (var i = 0; i < persoane.length; i++) {
                var nume = persoane[i].getElementsByTagName("nume")[0].textContent;
                var varsta = persoane[i].getElementsByTagName("varsta")[0].textContent;
                var adresa = persoane[i].getElementsByTagName("adresa")[0].textContent;
                tabel += "<tr><td>" + nume + "</td><td>" + varsta + "</td><td>" + adresa + "</td></tr>";
            }

            tabel += "</table>";
            document.getElementById("continut").innerHTML = tabel;
        }
    };
    xhttp.open("GET", "resurse/persoane.xml", true);
    xhttp.send();
}
function init() {
    trimiteFormular('form-despre', '/api/utilizatori');
}

function trimiteFormular(formularId, urlAPI) {
    const formular = document.getElementById(formularId);
    
    if (!formular) {
        console.error("Formularul cu ID-ul " + formularId + " nu a fost găsit!");
        return;
    }

    formular.addEventListener('submit', function(event) {
        event.preventDefault(); 

        const formData = new FormData(formular);

        fetch(urlAPI, {
            method: 'POST',
            body: formData
        })
        .then(response => response.json()) 
        .then(data => {
            if (data.success) {
                alert('Datele au fost trimise cu succes!');
            } else {
                alert('Eroare la trimiterea datelor: ' + data.message);
            }
        })
        .catch(error => {
            console.error('A apărut o eroare: ', error);
            alert('A apărut o eroare: ' + error);
        });
    });
}

