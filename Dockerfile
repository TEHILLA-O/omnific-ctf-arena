FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .
RUN node scripts/generate-assets.js

ENV NODE_ENV=production
ENV PORT=3000
ENV DATA_FILE=/app/data/state.json

EXPOSE 3000

CMD ["npm", "start"]
