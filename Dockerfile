FROM node:22-bookworm-slim

WORKDIR /app

# onnxruntime-node descarga por defecto los binarios de CUDA (GPU) en Linux.
# En un contenedor sin GPU no sirven y ocupan cientos de MB: se omiten.
ENV ONNXRUNTIME_NODE_INSTALL=skip

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV PORT=3002
EXPOSE 3002

CMD ["node", "server.js"]