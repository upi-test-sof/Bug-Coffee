FROM node:18-alpine

WORKDIR /app

# Instalar dependencias del sistema necesarias para pg
RUN apk add --no-cache python3 make g++

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3001

CMD ["node", "server.js"]
