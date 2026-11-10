FROM docker.arvancloud.ir/library/node:22-alpine

WORKDIR /app

# Configure Liara NPM Mirror globally
RUN npm config set registry https://package-mirror.liara.ir/repository/npm/ --global

COPY .npmrc ./.npmrc
COPY api/package.json ./
RUN npm install --omit=dev

COPY api/src ./src

ENV PORT=3001
ENV DATA_DIR=/data
EXPOSE 3001

CMD ["npm", "start"]
