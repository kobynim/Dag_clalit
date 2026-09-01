#!/usr/bin/env bash
# התקנה והפעלה אוטומטית של אתר ההנחיות הקליניות (Linux / macOS).
# הרצה:  bash setup.sh   (או:  chmod +x setup.sh && ./setup.sh)
set -e

echo "=== התקנת אתר ההנחיות הקליניות ==="
echo ""

if ! command -v node >/dev/null 2>&1; then
  echo "לא נמצא Node.js במחשב זה."
  echo "יש להתקין קודם גרסה 18 ומעלה מ-https://nodejs.org ולהריץ את הסקריפט שוב."
  exit 1
fi

echo "נמצא Node.js גרסה: $(node -v)"
echo ""

if [ ! -f .env.local ]; then
  echo "לא נמצא קובץ .env.local - יוצר אחד עם סיסמת ברירת מחדל."
  echo "חשוב: יש לערוך את .env.local ולהחליף את הסיסמה לפני שימוש בפועל בצוות!"
  RANDOM_SECRET=$(node -e "console.log(require('crypto').randomBytes(24).toString('hex'))")
  cat > .env.local <<EOF
EDIT_MODE_PASSWORD=clalit-guidelines-2024
EDIT_SESSION_SECRET=$RANDOM_SECRET
EOF
  echo ""
fi

echo "מתקין תלויות (npm install)..."
npm install

echo ""
echo "בונה גרסת production (npm run build)..."
npm run build

if ! command -v pm2 >/dev/null 2>&1; then
  echo ""
  echo "מתקין pm2 (שומר על השרת רץ ברקע, גם אחרי סגירת הטרמינל)..."
  npm install -g pm2
fi

echo ""
echo "מפעיל את השרת דרך pm2..."
pm2 delete dag-clalit >/dev/null 2>&1 || true
pm2 start npm --name "dag-clalit" -- start
pm2 save

IP=$(hostname -I 2>/dev/null | awk '{print $1}')

echo ""
echo "=== הותקן והופעל בהצלחה! ==="
echo "גישה מקומית:   http://localhost:3000"
if [ -n "$IP" ]; then
  echo "גישה מהרשת:    http://$IP:3000"
fi
echo ""
echo "כדי שהשרת יעלה אוטומטית גם אחרי הפעלה מחדש של המחשב, הריצו פעם אחת:"
echo "    pm2 startup"
echo "ובצעו את ההוראה שתופיע על המסך (בדרך כלל להעתיק-להדביק פקודה אחת עם sudo)."
echo ""
echo "פקודות שימושיות נוספות:"
echo "  pm2 stop dag-clalit     - עצירת השרת"
echo "  pm2 restart dag-clalit  - הפעלה מחדש (אחרי שינוי בקוד)"
echo "  pm2 logs dag-clalit     - צפייה בלוגים"
