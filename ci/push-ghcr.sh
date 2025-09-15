#!/bin/bash

# Valor por defecto
VERSION=""

# Parsear argumentos
while [[ $# -gt 0 ]]; do
  case "$1" in
    --v|-version)
      if [[ -n "$2" && "$2" != -* ]]; then
        VERSION="$2"
        shift 2
      else
        read -p "ℹ️  Ingrese el valor para $1 (por defecto: latest): " input_version
        VERSION="${input_version:-latest}"
        shift 1
      fi
      ;;
    *)
      echo "❌ Error: Opción desconocida $1"
      echo "Uso: $0 [--v VERSION] o [-version VERSION]"
      exit 1
      ;;
  esac
done

# Si no se pasó ninguna versión, preguntar interactivamente
if [[ -z "$VERSION" ]]; then
  read -p "ℹ️  Ingrese la versión de la imagen (por defecto: latest): " input_version
  VERSION="${input_version:-latest}"
fi

# DEFINICIÓN DE VARIABLES (hardcoded aquí)
PAT="XXXXX"
GITHUB_USERNAME="juanandresra"
IMAGE_NAME="ghcr.io/juanandresra/fin-track-web:$VERSION"

# Login a GitHub Container Registry
echo "$PAT" | docker login ghcr.io -u "$GITHUB_USERNAME" --password-stdin
if [ $? -ne 0 ]; then
  echo "❌ Error: Falló el login en ghcr.io"
  exit 1
fi

# Construir la imagen
docker build -t "$IMAGE_NAME" .
if [ $? -ne 0 ]; then
  echo "❌ Error: Falló la construcción de la imagen"
  exit 1
fi

# Subir la imagen
docker push "$IMAGE_NAME"
if [ $? -ne 0 ]; then
  echo "❌ Error: Falló el push de la imagen"
  exit 1
fi

echo "✅ Imagen publicada exitosamente en $IMAGE_NAME"
