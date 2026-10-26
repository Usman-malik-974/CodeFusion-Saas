import { CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ContestFeedback = () => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-bg-primary text-text-primary px-4">
      <div className="bg-bg-secondary border border-border-primary shadow-xl rounded-2xl p-8 max-w-md w-full text-center relative overflow-hidden">
        {/* Success Icon */}
        <div className="w-16 h-16 rounded-2xl bg-status-success-bg text-status-success-text border border-status-success-border flex items-center justify-center mx-auto mb-4 shadow-sm">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        {/* Message */}
        <h2 className="text-2xl font-black text-text-primary mb-2">
          Contest Submitted 🎉
        </h2>
        <p className="text-xs text-text-muted mb-6 leading-relaxed">
          Your answers have been submitted successfully. Scores and leaderboards will be available once the contest window concludes.
        </p>

        {/* Button */}
        <button
          onClick={() => navigate("/")}
          className="px-6 py-2.5 bg-brand-primary hover:bg-brand-secondary text-white font-semibold text-xs rounded-xl shadow hover:shadow-md transition cursor-pointer"
        >
          Return to Home
        </button>
      </div>
    </div>
  );
};

export default ContestFeedback;
