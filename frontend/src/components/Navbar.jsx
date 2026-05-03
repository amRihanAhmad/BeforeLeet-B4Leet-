import { NavLink, useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../authSlice';
import { Code2, User, LogOut, Settings, Trophy, Menu, Sun, Moon, Home } from 'lucide-react';
import { useState, useEffect } from 'react';

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
  };

  return (
    <nav className="navbar bg-base-100 shadow-lg px-4 sticky top-0 z-50">
      <div className="navbar-start">
        <div className="dropdown">
          <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden">
            <Menu className="h-5 w-5" />
          </div>
          <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52">
            <li><NavLink to="/" className="gap-2"><Home className="h-4 w-4" />Home</NavLink></li>
            {isAuthenticated && <li><NavLink to="/problems" className="gap-2"><Trophy className="h-4 w-4" />Questions</NavLink></li>}
            {isAuthenticated && <li><NavLink to="/profile" className="gap-2"><User className="h-4 w-4" />Profile</NavLink></li>}
            {user?.role === 'admin' && <li><NavLink to="/admin" className="gap-2"><Settings className="h-4 w-4" />Admin</NavLink></li>}
          </ul>
        </div>
        <NavLink to="/" className="btn btn-ghost text-xl gap-2">
          <Code2 className="h-6 w-6 text-primary" />
          <span className="font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            B4Leet
          </span>
        </NavLink>
      </div>

      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1 gap-2">
          <li>
            <NavLink
              to="/"
              className={({ isActive }) => isActive ? 'active font-semibold' : ''}
            >
              <Home className="h-4 w-4" />
              Home
            </NavLink>
          </li>
          {isAuthenticated && (
            <li>
              <NavLink
                to="/problems"
                className={({ isActive }) => isActive ? 'active font-semibold' : ''}
              >
                <Trophy className="h-4 w-4" />
                Questions
              </NavLink>
            </li>
          )}
          {isAuthenticated && (
            <li>
              <NavLink
                to="/profile"
                className={({ isActive }) => isActive ? 'active font-semibold' : ''}
              >
                <User className="h-4 w-4" />
                Profile
              </NavLink>
            </li>
          )}
          {user?.role === 'admin' && (
            <li>
              <NavLink
                to="/admin"
                className={({ isActive }) => isActive ? 'active font-semibold bg-secondary/10 text-secondary' : 'text-secondary hover:bg-secondary/10'}
              >
                <Settings className="h-4 w-4" />
                Admin
              </NavLink>
            </li>
          )}
        </ul>
      </div>

      <div className="navbar-end gap-2">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="btn btn-ghost btn-circle swap swap-rotate"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <Sun className="h-5 w-5 text-yellow-400" />
          ) : (
            <Moon className="h-5 w-5 text-slate-700" />
          )}
        </button>

        {isAuthenticated ? (
          <div className="dropdown dropdown-end">
            <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar placeholder">
              <div className="bg-primary text-primary-content rounded-full w-10 h-10 flex items-center justify-center">
                <span className="text-lg font-semibold">{user?.firstName?.charAt(0).toUpperCase()}</span>
              </div>
            </div>
            <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52">
              <li className="menu-title px-4 py-2">
                <span className="text-base font-semibold">{user?.firstName}</span>
                <span className="text-xs opacity-60">{user?.emailId}</span>
              </li>
              <div className="divider my-0"></div>
              <li>
                <NavLink to="/profile" className="gap-2">
                  <User className="h-4 w-4" />
                  Profile
                </NavLink>
              </li>
              {user?.role === 'admin' && (
                <li>
                  <NavLink to="/admin" className="gap-2">
                    <Settings className="h-4 w-4" />
                    Admin Panel
                  </NavLink>
                </li>
              )}
              <div className="divider my-0"></div>
              <li>
                <button onClick={handleLogout} className="gap-2 text-error">
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </li>
            </ul>
          </div>
        ) : (
          <>
            <NavLink to="/login" className="btn btn-ghost btn-sm">
              Login
            </NavLink>
            <NavLink to="/signup" className="btn btn-primary btn-sm">
              Sign Up
            </NavLink>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
