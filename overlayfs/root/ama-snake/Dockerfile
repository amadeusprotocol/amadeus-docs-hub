FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --production
COPY . .
RUN mkdir -p data
EXPOSE 80
CMD ["node", "src/server.js"]
