onmessage = function (e) {
    console.log("👷 Worker a primit:", e.data);
    postMessage(`Produs adăugat: ${e.data.nume} - ${e.data.cantitate}`);
};
