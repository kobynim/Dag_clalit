import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="mb-2 text-3xl font-bold text-slate-800">הדף לא נמצא</h1>
      <p className="mb-6 text-slate-500">ייתכן שהדף הוסר או שהכתובת שגויה.</p>
      <Link href="/" className="rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700">
        חזרה לדף הראשי
      </Link>
    </div>
  );
}
