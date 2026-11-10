FROM docker.arvancloud.ir/library/node:22-alpine

WORKDIR /app

# Configure Liara NPM Mirror globally
RUN npm config set registry https://package-mirror.liara.ir/repository/npm/ --global

COPY .npmrc ./.npmrc
COPY web/package.json ./
RUN npm install

COPY web/ ./

ENV VITE_API_PROXY=http://api:3001
EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
