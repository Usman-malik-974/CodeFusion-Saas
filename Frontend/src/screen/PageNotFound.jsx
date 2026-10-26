import { useNavigate } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";

const PageNotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-bg-primary text-text-primary px-4">
      {/* Wrapper Card */}
      <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-xl p-8 lg:p-10 flex flex-col items-center text-center max-w-md w-full">
        {/* Illustration / Emoji */}
        <div className="text-6xl mb-4 animate-bounce">🚧</div>

        <h1 className="text-6xl font-black text-brand-primary mb-2">404</h1>
        <h2 className="text-xl font-bold text-text-primary mb-2">
          Page Not Found
        </h2>
        <p className="text-xs text-text-muted mb-6 leading-relaxed">
          Oops! The page you’re looking for doesn’t exist, has been removed, or is temporarily unavailable.
        </p>

        {/* Buttons */}
        <div className="flex gap-3 w-full justify-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border-primary bg-bg-tertiary text-text-secondary hover:text-text-primary font-semibold text-xs shadow-sm hover:border-brand-primary transition cursor-pointer"
          >
            <ArrowLeft size={16} /> Go Back
          </button>
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-secondary text-white font-semibold text-xs shadow hover:shadow-md transition cursor-pointer"
          >
            <Home size={16} /> Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default PageNotFound;
