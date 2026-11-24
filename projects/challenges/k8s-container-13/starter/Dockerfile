FROM node:22-slim
WORKDIR /app
COPY . .
RUN npm ci --omit=dev
RUN rm -f deploy.env
USER node
CMD ["node", "src/server.js"]
