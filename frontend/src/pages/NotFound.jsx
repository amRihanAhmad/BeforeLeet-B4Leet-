import { NavLink } from 'react-router';
import { Home, ArrowLeft, Code2, Search } from 'lucide-react';

function NotFound() {
  return (
    <div className="min-h-screen bg-base-200 flex items-center justify-center p-4">
      <div className="text-center max-w-lg">
        {/* Animated 404 */}
        <div className="relative mb-8">
          <div className="text-[150px] font-bold text-base-content/5 select-none">404</div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse"></div>
              <div className="relative p-6 bg-gradient-to-br from-primary to-purple-600 rounded-full shadow-lg">
                <Code2 className="h-16 w-16 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Message */}
        <h1 className="text-4xl font-bold text-base-content mb-4">
          Page Not Found
        </h1>
        <p className="text-base-content/60 mb-8 text-lg">
          Oops! The page you're looking for doesn't exist or has been moved.
          Maybe try searching for something else?
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <NavLink
            to="/"
            className="btn btn-primary gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            <Home className="h-5 w-5" />
            Go Home
          </NavLink>
          <button
            onClick={() => window.history.back()}
            className="btn btn-ghost gap-2"
          >
            <ArrowLeft className="h-5 w-5" />
            Go Back
          </button>
        </div>

        {/* Fun suggestions */}
        <div className="mt-12 p-6 bg-base-100 rounded-2xl shadow-lg border border-base-300">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Search className="h-5 w-5 text-primary" />
            <span className="font-semibold">While you're here...</span>
          </div>
          <p className="text-base-content/60 text-sm mb-4">
            Why not practice some coding problems?
          </p>
          <NavLink
            to="/problems"
            className="btn btn-sm btn-outline btn-primary"
          >
            Browse Questions
          </NavLink>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-primary/10 rounded-full blur-2xl"></div>
        <div className="absolute bottom-20 right-10 w-32 h-32 bg-secondary/10 rounded-full blur-2xl"></div>
      </div>
    </div>
  );
}

export default NotFound;
