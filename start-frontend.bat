@echo off
echo === Démarrage de l'interface BuildMarket (Frontend) ===
cd frontend
echo Installation des dépendances...
npm install
echo.
echo Interface disponible sur http://localhost:5173
npm run dev
