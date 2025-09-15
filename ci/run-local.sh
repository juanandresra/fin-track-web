#!/bin/bash

# Variables internas
IMAGE_NAME="fin-track-web"
IMAGE_TAG="latest"
DOCKERFILE_PATH="."
ENV_FILE=".env"
CONTAINER_NAME="fin-track-web"
EXPOSED_PORT=3000  # Puerto expuesto en el contenedor
HOST_PORT=3000      # Puerto en el host (puedes cambiarlo)

# Construcción de la imagen
echo "🔧 Construyendo la imagen Docker: $IMAGE_NAME:$IMAGE_TAG..."
docker build -t "$IMAGE_NAME:$IMAGE_TAG" "$DOCKERFILE_PATH"
if [ $? -ne 0 ]; then
  echo "❌ Error al construir la imagen."
  exit 1
fi
echo "✅ Imagen creada con éxito."

# Verificar si el archivo .env existe
if [ ! -f "$ENV_FILE" ]; then
  echo "⚠️  Archivo $ENV_FILE no encontrado. Aborta ejecución."
  exit 1
fi

# Limpiar archivo de retorno de carro (solo si estás en Windows)
ENV_CLEANED=$(mktemp)
tr -d '\r' < "$ENV_FILE" > "$ENV_CLEANED"

# Leer .env y convertir a --env KEY=VALUE
ENV_OPTIONS=""
while IFS='=' read -r key value || [ -n "$key" ]; do
  [[ "$key" =~ ^#.*$ || -z "$key" ]] && continue
  ENV_OPTIONS+="--env $key=$(echo "$value" | sed 's/^"\(.*\)"$/\1/') "
done < "$ENV_CLEANED"

# Mostrar el resultado
echo "✅ Variables parseadas:"
echo "$ENV_OPTIONS"

# Limpiar archivo temporal
rm "$ENV_CLEANED"

# Ejecutar contenedor con puerto y variables de entorno
echo "🚀 Ejecutando contenedor: $CONTAINER_NAME..."
docker run --name "$CONTAINER_NAME" -it --rm \
  -p "$HOST_PORT:$EXPOSED_PORT" \
  $ENV_OPTIONS \
  "$IMAGE_NAME:$IMAGE_TAG"
