#!/bin/bash
# Generate RSA keys for card encryption

mkdir -p keys

echo "Generating RSA keys..."

# Generate private key
openssl genrsa -out keys/private_key.pem 2048

# Generate public key
openssl rsa -in keys/private_key.pem -outform PEM -pubout -out keys/public_key.pem

chmod 600 keys/private_key.pem
chmod 644 keys/public_key.pem

# Automate frontend .env update
FRONTEND_ENV_FILE="frontend/.env"
if [ -f "keys/public_key.pem" ]; then
  echo "Updating $FRONTEND_ENV_FILE..."
  # Format the public key into a single line
  PUBLIC_KEY_CONTENT=$(awk 'NF {sub(/\r/, ""); printf "%s\\n",$0;}' keys/public_key.pem)
  
  if [ -f "$FRONTEND_ENV_FILE" ]; then
    # Remove existing VITE_PUBLIC_KEY line
    sed -i '/^VITE_PUBLIC_KEY=/d' "$FRONTEND_ENV_FILE"
    # Append new key
    echo "VITE_PUBLIC_KEY=\"$PUBLIC_KEY_CONTENT\"" >> "$FRONTEND_ENV_FILE"
    echo "Successfully updated VITE_PUBLIC_KEY in $FRONTEND_ENV_FILE"
  else
    echo "VITE_PUBLIC_KEY=\"$PUBLIC_KEY_CONTENT\"" > "$FRONTEND_ENV_FILE"
    echo "Created $FRONTEND_ENV_FILE with VITE_PUBLIC_KEY"
  fi
else
  echo "Error: keys/public_key.pem not found. Skipping frontend .env update."
fi

echo "Keys generated successfully."
echo "Important: Keep keys/private_key.pem secret!"

# Automate backend .env update
BACKEND_ENV_FILE="backend/.env"
if [ -f "keys/private_key.pem" ]; then
  echo "Updating $BACKEND_ENV_FILE..."
  # Format the private key into a single line
  PRIVATE_KEY_CONTENT=$(awk 'NF {sub(/\r/, ""); printf "%s\\n",$0;}' keys/private_key.pem)
  
  if [ -f "$BACKEND_ENV_FILE" ]; then
    # Remove existing PRIVATE_KEY_PEM line (safe for Linux/GNU sed)
    sed -i '/^PRIVATE_KEY_PEM=/d' "$BACKEND_ENV_FILE"
    # Append new key
    echo "PRIVATE_KEY_PEM=\"$PRIVATE_KEY_CONTENT\"" >> "$BACKEND_ENV_FILE"
    echo "Successfully updated PRIVATE_KEY_PEM in $BACKEND_ENV_FILE"
  else
    echo "PRIVATE_KEY_PEM=\"$PRIVATE_KEY_CONTENT\"" > "$BACKEND_ENV_FILE"
    echo "Created $BACKEND_ENV_FILE with PRIVATE_KEY_PEM"
  fi
else
  echo "Error: keys/private_key.pem not found. Skipping .env update."
fi
