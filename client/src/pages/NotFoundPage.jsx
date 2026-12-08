import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-display font-extrabold text-indigo-600">404</p>
      <h1 className="text-2xl font-bold text-slate-900 mt-3">Page Not Found</h1>
      <p className="text-sm text-slate-500 mt-1 max-w-md">
        The page you requested does not exist or has moved.
      </p>
      <Link
        to="/"
        className="mt-6 px-6 py-2.5 text-sm font-semibold bg-slate-900 text-white rounded-xl hover:bg-indigo-600 transition"
      >
        Return Home
      </Link>
    </div>
  );
}
