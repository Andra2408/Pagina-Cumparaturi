import os
import json
import socket
import threading
import io
import gzip
from http.server import BaseHTTPRequestHandler, HTTPServer

def send_file_with_gzip(clientsocket, fisier, tipMedia):
    buffer = io.BytesIO()
    with gzip.GzipFile(fileobj=buffer, mode='w') as f:
        f.write(fisier.read())
    compressed_data = buffer.getvalue()

    clientsocket.sendall(b'HTTP/1.1 200 OK\r\n')
    clientsocket.sendall(b'Content-Encoding: gzip\r\n')
    clientsocket.sendall(('Content-Length: ' + str(len(compressed_data)) + '\r\n').encode())
    clientsocket.sendall(('Content-Type: ' + tipMedia + '\r\n').encode())
    clientsocket.sendall(b'Server: My PW Server\r\n')
    clientsocket.sendall(b'\r\n')
    clientsocket.sendall(compressed_data)

def process_post_request(cale, body, clientsocket):
   if cale == '/api/utilizatori':
    try:
        utilizator = json.loads(body)

        utilizator_filtrat = {
            "utilizator": utilizator.get("utilizator"),
            "parola": utilizator.get("parola")
        }

        fisier_json = os.path.join('continut', 'resurse', 'utilizatori.json')
        if os.path.exists(fisier_json):
            with open(fisier_json, 'r', encoding='utf-8') as f:
                lista = json.load(f)
        else:
            lista = []

        lista.append(utilizator_filtrat)

        with open(fisier_json, 'w', encoding='utf-8') as f:
            json.dump(lista, f, indent=2, ensure_ascii=False)

        raspuns_json = json.dumps({"mesaj": "Utilizator salvat cu succes!"})
        clientsocket.sendall(b'HTTP/1.1 200 OK\r\n')
        clientsocket.sendall((f'Content-Length: {len(raspuns_json.encode())}\r\n').encode())
        clientsocket.sendall(b'Content-Type: application/json\r\n')
        clientsocket.sendall(b'Server: My PW Server\r\n')
        clientsocket.sendall(b'\r\n')
        clientsocket.sendall(raspuns_json.encode())

    except Exception as e:
        eroare = json.dumps({"eroare": str(e)})
        clientsocket.sendall(b'HTTP/1.1 500 Internal Server Error\r\n')
        clientsocket.sendall((f'Content-Length: {len(eroare.encode())}\r\n').encode())
        clientsocket.sendall(b'Content-Type: application/json\r\n')
        clientsocket.sendall(b'Server: My PW Server\r\n')
        clientsocket.sendall(b'\r\n')
        clientsocket.sendall(eroare.encode())

def handle_client(clientsocket):
    cerere = ''
    linieDeStart = ''
    while True:
        buf = clientsocket.recv(1024)
        if len(buf) < 1:
            break
        cerere += buf.decode()
        pozitie = cerere.find('\r\n')
        if pozitie > -1 and linieDeStart == '':
            linieDeStart = cerere[:pozitie]
            break

    if linieDeStart == '':
        clientsocket.close()
        return

    elementeLinie = linieDeStart.split()
    metoda = elementeLinie[0]
    cale = elementeLinie[1]

    if metoda == 'POST':
        body = cerere.split('\r\n\r\n', 1)[1] if '\r\n\r\n' in cerere else ''
        process_post_request(cale, body, clientsocket)
        clientsocket.close()
        return

    numeResursaCeruta = cale
    if numeResursaCeruta == '/':
        numeResursaCeruta = 'index.html'

    numeFisier = numeResursaCeruta.lstrip('/')
    if not os.path.isfile(numeFisier):
        numeFisier = os.path.join('continut', numeFisier)

    try:
        fisier = open(numeFisier, 'rb')

        
        extensie = numeFisier.split('.')[-1]
        tipuriMedia = {
            'html': 'text/html; charset=utf-8',
            'css': 'text/css; charset=utf-8',
            'js': 'application/javascript; charset=utf-8',
            'png': 'image/png',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'gif': 'image/gif',
            'ico': 'image/x-icon',
            'xml': 'application/xml; charset=utf-8',
            'json': 'application/json; charset=utf-8'
        }
        tipMedia = tipuriMedia.get(extensie, 'text/plain; charset=utf-8')

        
        if 'gzip' in cerere:
            send_file_with_gzip(clientsocket, fisier, tipMedia)
        else:
            
            clientsocket.sendall(b'HTTP/1.1 200 OK\r\n')
            clientsocket.sendall(('Content-Length: ' + str(os.stat(numeFisier).st_size) + '\r\n').encode())
            clientsocket.sendall(('Content-Type: ' + tipMedia + '\r\n').encode())
            clientsocket.sendall(b'Server: My PW Server\r\n')
            clientsocket.sendall(b'\r\n')

            buf = fisier.read(1024)
            while buf:
                clientsocket.send(buf)
                buf = fisier.read(1024)

        fisier.close()

    except IOError:
        msg = f'Eroare! Resursa cerută {numeResursaCeruta} nu a putut fi găsită!'
        clientsocket.sendall(b'HTTP/1.1 404 Not Found\r\n')
        clientsocket.sendall(('Content-Length: ' + str(len(msg.encode())) + '\r\n').encode())
        clientsocket.sendall(b'Content-Type: text/plain; charset=utf-8\r\n')
        clientsocket.sendall(b'Server: My PW Server\r\n')
        clientsocket.sendall(b'\r\n')
        clientsocket.sendall(msg.encode())

    finally:
        clientsocket.close()

def start_server():
    serversocket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    serversocket.bind(('', 5678))
    serversocket.listen(5)

    print("Serverul rulează pe portul 5678...")

    while True:
        clientsocket, address = serversocket.accept()
        print(f"S-a conectat un client de la adresa: {address}")
        thread = threading.Thread(target=handle_client, args=(clientsocket,))
        thread.start()

if __name__ == '__main__':
    start_server()
