# syntax=docker/dockerfile:1.7
#
# Imagen multi-stage del panel (React + Vite)
#   development → Vite con recarga en caliente; el código se monta como volumen
#   build       → compila el SPA (tsc + vite build) a /app/dist
#   production  → Nginx sin privilegios sirve /dist y hace de proxy de /api hacia Laravel
#
#   docker build --target production -t admin-web .
#
# Una sola imagen sirve para dev, qas y prod: la URL del backend se define al
# arrancar el contenedor (API_UPSTREAM), no al compilar.

ARG NODE_VERSION=24
ARG NGINX_VERSION=1.29

############################################
# deps: node_modules (cacheado por package-lock.json)
############################################
FROM node:${NODE_VERSION}-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
      npm ci --no-audit --no-fund

############################################
# development
############################################
FROM deps AS development

ENV NODE_ENV=development
COPY . .

EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

############################################
# build: compila el SPA
############################################
FROM deps AS build

# Valores públicos: terminan dentro del JavaScript que descarga el navegador.
# Nunca pases aquí contraseñas ni tokens.
ARG VITE_APP_NAME="API Core"
ARG VITE_API_URL=/api/v1
ENV VITE_APP_NAME=${VITE_APP_NAME} \
      VITE_API_URL=${VITE_API_URL}

COPY . .
RUN npm run build

############################################
# production: Nginx sin privilegios (usuario 101, puerto 8080)
############################################
FROM nginxinc/nginx-unprivileged:${NGINX_VERSION}-alpine AS production

ARG APP_VERSION=local
ARG VCS_REF=unknown
LABEL org.opencontainers.image.title="admin-web" \
      org.opencontainers.image.description="Panel administrativo de API Core (React + Vite)" \
      org.opencontainers.image.source="https://github.com/Caglos12/admin-web" \
      org.opencontainers.image.version="${APP_VERSION}" \
      org.opencontainers.image.revision="${VCS_REF}"

# Valores por defecto; se sobrescriben con -e / environment al arrancar.
#   API_UPSTREAM   → a dónde se reenvía /api (servicio nginx de api-core, o https://api.tudominio.com)
#   NGINX_RESOLVER → DNS para resolver API_UPSTREAM (127.0.0.11 = DNS interno de Docker)
ENV API_UPSTREAM=http://nginx:80 \
      NGINX_RESOLVER=127.0.0.11

# Las plantillas de /etc/nginx/templates se procesan con envsubst al arrancar
COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY docker/nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

# Forma JSON (sin shell): wget termina con código distinto de 0 si /healthz no responde 200
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
      CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1:8080/healthz"]