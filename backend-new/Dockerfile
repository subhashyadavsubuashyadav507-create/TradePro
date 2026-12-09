
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

COPY backend-new/server.js ./server.js

EXPOSE 10000

CMD ["npm", "start"]

