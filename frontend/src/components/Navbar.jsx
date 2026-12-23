import { Link } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { LogOut, MessageSquare, Settings } from "lucide-react";

const Navbar = () => {
  const { logout, authUser } = useAuthStore();

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-14 border-b border-base-300 bg-base-100/80 backdrop-blur-lg">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-3 sm:px-4">
        <Link to="/" className="flex items-center gap-2.5 rounded-lg transition-opacity hover:opacity-80">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-content">
            <MessageSquare className="size-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">Chatty</span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link to="/settings" className="btn btn-ghost max-sm:btn-circle sm:btn-sm" aria-label="Settings">
            <Settings className="size-5" />
            <span className="hidden sm:inline">Settings</span>
          </Link>

          {authUser && (
            <>
              <Link to="/profile" className="btn btn-ghost max-sm:btn-circle sm:btn-sm" aria-label={`Profile, ${authUser.fullName}`}>
                <img
                  src={authUser.profilePic || "/avatar.png"}
                  alt=""
                  className="size-6 rounded-full object-cover"
                />
                <span className="hidden sm:inline max-w-32 truncate">{authUser.fullName}</span>
              </Link>

              <button className="btn btn-ghost max-sm:btn-circle sm:btn-sm" onClick={logout} aria-label="Log out">
                <LogOut className="size-5" />
                <span className="hidden sm:inline">Log out</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
export default Navbar;
