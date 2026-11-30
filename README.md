# ChatIA

Aplicació web de xat en temps real amb sales públiques i privades i assistència d'intel·ligència artificial.

## 1. Com funciona el projecte?

ChatIA permet als usuaris:

- Registrar-se i iniciar sessió.
- Crear i participar en sales públiques o privades amb contrasenya.
- Enviar i rebre missatges en temps real.
- Utilitzar la IA per obtenir respostes dins del xat.

El projecte utilitza Node.js, Express, Socket.IO i MongoDB. Nginx distribueix el trànsit entre els dos servidors de l'aplicació (`app1` i `app2`).

## 2. Tecnologies utilitzades

- Node.js i Express
- MongoDB i Mongoose
- Socket.IO
- EJS, HTML, CSS i JavaScript
- Docker i Docker Compose
- Nginx
- GitLab CI/CD
- API d'IA

## 3. Requisits

Abans de començar, necessites:

- Git
- Docker
- Docker Compose
- Una clau API de Groq

## 4. Descarregar el projecte

```bash
git clone URL_DEL_REPOSITORI
cd projecte-chat-ai-abp
```

## 5. Configurar el fitxer `.env`

Crea un fitxer `.env` a l'arrel del projecte:

```env
# MongoDB
MONGO_USER=admin
MONGO_PASS=admin123
MONGO_URI=mongodb://admin:admin123@mongo:27017/chatai?authSource=admin

# Web
NGINX_PORT=8080
PORT=3000

# Mongo Express
ME_USER=admin
ME_PASS=admin123
ME_PORT=8081

# API de Groq
GROQ_API_KEY=
```

Substitueix els valors d'exemple per les teves pròpies dades. La contrasenya de MongoDB ha de coincidir amb la que apareix a `MONGO_URI`. Introdueix la teva clau API de Groq.

## 6. Iniciar i aturar el projecte

Construir les imatges i iniciar tots els serveis:

```bash
docker compose up -d --build
```

Comprovar l'estat dels contenidors:

```bash
docker compose ps
```

Consultar els registres de l'aplicació:

```bash
docker compose logs -f app1
```

Aturar els contenidors:

```bash
docker compose down
```

Les dades de MongoDB es conserven als volums quan s'aturen els contenidors.

## 7. Accés a l'aplicació

- ChatIA: [http://localhost:8080](http://localhost:8080)
- Mongo Express: [http://localhost:8081](http://localhost:8081)

Per accedir-hi des d'un altre ordinador de la mateixa xarxa, substitueix `localhost` per l'adreça IP del servidor.

Mongo Express utilitza les credencials configurades a `ME_USER` i `ME_PASS`.

## 8. Còpies de seguretat (Backup)

El projecte inclou un servei de còpies de seguretat que utilitza `mongodump` per crear còpies de MongoDB.

Les còpies es desen a la carpeta local `backups/`, connectada amb la carpeta `/backups` del contenidor. L'script també elimina automàticament les còpies de més de 7 dies.

Consultar els registres:

```bash
docker compose logs -f backup
```

Comprovar els fitxers de còpia de seguretat:

```bash
docker compose exec backup ls -lh /backups
```

## 9. Integració i desplegament continus (GitLab CI/CD)

El projecte utilitza GitLab CI/CD per executar automàticament les tasques definides a `.gitlab-ci.yml`.

El GitLab Runner executa les tasques del pipeline quan es fan canvis a les branques configurades (`test` i `main`).

Per iniciar el Runner manualment, si no està funcionant com a servei i està instal·lat a `~/bin`:

```bash
~/bin/gitlab-runner run
```

Per comprovar el resultat:

1. Accedeix al repositori de GitLab.
2. Entra a **Build → Pipelines**.
3. Selecciona l'últim pipeline.
4. Comprova si les tasques han finalitzat correctament.
5. Si alguna tasca falla, obre-la i consulta els registres per trobar l'error.

## 10. Estructura del projecte

- `app/`: codi principal de Node.js.
- `app/controllers/`: controladors.
- `app/models/`: models de MongoDB.
- `app/routes/`: rutes de l'aplicació.
- `app/public/`: fitxers JavaScript i CSS.
- `app/views/`: plantilles EJS.
- `nginx/`: configuració del servidor Nginx.
- `backups/`: còpies de seguretat de MongoDB.
- `logs/`: registres de Nginx.
- `web/`: carpeta del projecte web.
- `backup.sh`: script de còpies de seguretat.
- `docker-compose.yml`: configuració dels serveis Docker.
- `.gitlab-ci.yml`: configuració del pipeline de GitLab.