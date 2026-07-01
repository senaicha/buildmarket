@echo off
echo === Démarrage du serveur BuildMarket (Backend) ===
cd backend
if not exist .env (
    echo ATTENTION: Fichier .env manquant!
    echo Copiez .env.example en .env et renseignez votre mot de passe MySQL
    copy .env.example .env
    echo Editez maintenant le fichier backend\.env puis relancez ce script
    pause
    exit
)
echo Installation des dépendances...
npm install
echo.
echo Serveur API démarré sur http://localhost:5000
npm run dev
