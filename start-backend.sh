#!/bin/bash
echo "=== Démarrage du serveur BuildMarket (Backend) ==="
cd backend
if [ ! -f .env ]; then
    echo "ATTENTION: Fichier .env manquant!"
    cp .env.example .env
    echo "Editez backend/.env avec votre mot de passe MySQL puis relancez"
    exit 1
fi
npm install
npm run dev
