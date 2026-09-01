@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul
echo === התקנת אתר ההנחיות הקליניות ===
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo לא נמצא Node.js במחשב זה.
  echo יש להתקין קודם גרסה 18 ומעלה מ-https://nodejs.org ולהריץ את הסקריפט שוב.
  pause
  exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do echo נמצא Node.js גרסה: %%v
echo.

if not exist .env.local (
  echo לא נמצא קובץ .env.local - יוצר אחד עם סיסמת ברירת מחדל.
  echo חשוב: יש לערוך את .env.local ולהחליף את הסיסמה לפני שימוש בפועל בצוות!
  (
    echo EDIT_MODE_PASSWORD=clalit-guidelines-2024
    echo EDIT_SESSION_SECRET=change-me-%RANDOM%%RANDOM%%RANDOM%%RANDOM%
  ) > .env.local
  echo.
)

echo מתקין תלויות ^(npm install^)...
call npm install
if errorlevel 1 goto :error

echo.
echo בונה גרסת production ^(npm run build^)...
call npm run build
if errorlevel 1 goto :error

where pm2 >nul 2>nul
if errorlevel 1 (
  echo.
  echo מתקין pm2 ^(שומר על השרת רץ ברקע, גם אחרי סגירת החלון^)...
  call npm install -g pm2
)

echo.
echo מפעיל את השרת דרך pm2...
call pm2 delete dag-clalit >nul 2>nul
call pm2 start npm --name "dag-clalit" -- start
call pm2 save

echo.
echo === הותקן והופעל בהצלחה! ===
echo גישה מקומית:   http://localhost:3000
echo גישה מהרשת:    השתמשו בכתובת ה-IP של מחשב זה ^(ipconfig^) בפורט 3000
echo.
echo כדי שהשרת יעלה אוטומטית גם אחרי הפעלה מחדש של המחשב:
echo   1. הריצו פעם אחת (כמנהל):  npm install -g pm2-windows-startup
echo   2. ואז:                    pm2-startup install
echo (אם זה לא עובד בגרסת Windows שלכם, אפשר גם לעטוף את "npm start" כשירות
echo  Windows עם הכלי החינמי NSSM - חפשו "nssm windows service npm start")
echo.
echo פקודות שימושיות נוספות:
echo   pm2 stop dag-clalit     - עצירת השרת
echo   pm2 restart dag-clalit  - הפעלה מחדש ^(אחרי שינוי בקוד^)
echo   pm2 logs dag-clalit     - צפייה בלוגים
pause
exit /b 0

:error
echo.
echo אירעה שגיאה בהתקנה. יש לבדוק את ההודעות למעלה ולנסות שוב.
pause
exit /b 1
