FROM node:20-alpine
WORKDIR /usr/src/app
COPY package.json package-lock.json* .npmrc* ./
RUN npm install --no-audit --no-fund || true
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host"]
