@echo off
echo Installing WorkConnect Dependencies...
echo.

echo Installing root dependencies...
npm install

echo.
echo Installing server dependencies...
cd server
npm install

echo.
echo Installing client dependencies...
cd ../client
npm install

echo.
echo Installation complete!
echo.
echo To start the development server, run:
echo npm run dev
echo.
pause
