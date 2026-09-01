FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM alpine AS export
COPY --from=builder /app/dist /dist
CMD ["sh", "-c", "cp -r /dist/* /output && echo 'done'"]