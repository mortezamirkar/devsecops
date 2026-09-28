FROM docker.arvancloud.ir/library/node:22-alpine

WORKDIR /app

COPY .npmrc ./.npmrc
COPY api/package.json ./
RUN npm install --omit=dev

COPY api/src ./src

ENV PORT=3001
ENV DATA_DIR=/data
EXPOSE 3001

CMD ["npm", "start"]
