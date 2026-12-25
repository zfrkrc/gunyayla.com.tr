FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY index.js /app/index.js
COPY entrypoint.sh /entrypoint.sh
COPY sources.default.json /app/sources.default.json
COPY lib /app/lib
RUN chmod +x /entrypoint.sh
CMD ["/entrypoint.sh"]
