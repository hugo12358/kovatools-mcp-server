FROM node:22-alpine
WORKDIR /app
COPY package.json index.mjs ./
ENV NODE_ENV=production
ENTRYPOINT ["node", "/app/index.mjs"]
