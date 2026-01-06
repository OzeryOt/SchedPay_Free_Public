# --- build stage ---
FROM node:20-alpine AS build
WORKDIR /app

# package dosyaları alt klasörde
COPY schedpay-web/package*.json ./schedpay-web/
WORKDIR /app/schedpay-web
RUN npm ci

COPY schedpay-web ./
RUN npm run build

# --- runtime stage ---
FROM nginx:alpine AS runtime

COPY schedpay-web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/schedpay-web/out /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
