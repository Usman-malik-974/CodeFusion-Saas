import { useState, useCallback } from "react";
import { Trash2, EditIcon } from "lucide-react";
import React from "react";
import { MdContentCopy, MdDone, MdLeaderboard } from "react-icons/md";
import { Clock } from "lucide-react";
import { CopyToClipboard } from "react-copy-to-clipboard";

const AdminContestCard = React.memo(({ contest, type, onEditClick, onDeleteClick, onLiveEditClick, onLeaderBoardClick }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = useCallback(() => {
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  }, []);

  return (
    <div
      className="relative bg-bg-secondary rounded-2xl p-6 border border-border-primary hover:border-brand-border shadow-xs hover:shadow-md 
      flex flex-col items-center text-center cursor-pointer
      transition-all duration-200 group"
    >
      {/* Title */}
      <h4 className="text-lg font-bold text-text-primary tracking-tight group-hover:text-brand-primary transition-colors" title="Contest Name">
        {contest.name}
      </h4>

      {(type === "upcoming" || type === "live") && (
        <span className="text-xs font-mono text-text-muted mt-0.5 mb-3" title="Contest Code">
          #{contest.code}
        </span>
      )}

      {/* Copy Link Button */}
      {(type === "upcoming" || type === "live") && (
        <CopyToClipboard
          text={`${(import.meta.env.VITE_FRONTEND_URL || window.location.origin).replace(/\/+$/, "")}/test/${contest.link}`}
          onCopy={copyToClipboard}
        >
          <button 
            onClick={(e) => e.stopPropagation()}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-text-muted hover:text-brand-primary hover:bg-bg-hover transition-colors cursor-pointer" 
            title="Copy Contest Link"
          >
            {copied ? <MdDone size={18} className="text-status-success" /> : <MdContentCopy size={18} />}
          </button>
        </CopyToClipboard>
      )}

      {/* Status Badge */}
      <div className="my-2">
        {type === "previous" && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-status-danger-bg text-status-danger border border-status-danger/30">
            <span className="w-1.5 h-1.5 rounded-full bg-status-danger" /> Ended
          </span>
        )}

        {type === "live" && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-status-success-bg text-status-success border border-status-success/30">
            <span className="w-1.5 h-1.5 rounded-full bg-status-success animate-pulse" /> Ends In: {contest.timeLeft || "Loading..."}
          </span>
        )}

        {type === "upcoming" && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-status-info-bg text-status-info border border-status-info/30">
            <span className="w-1.5 h-1.5 rounded-full bg-status-info" /> Starts In: {contest.timeLeft || "Loading..."}
          </span>
        )}
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-border-primary my-3" />

      {/* Duration */}
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-bg-tertiary text-text-secondary border border-border-primary">
        <Clock size={13} className="text-brand-primary" />
        <span>Duration: {contest.duration} mins</span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 mt-4 pt-1">
        {type === "previous" && (
          <button
            title="Leaderboard"
            className="px-3 py-1.5 rounded-lg bg-brand-light text-brand-primary hover:bg-brand-primary hover:text-white border border-brand-border/40 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 shadow-xs"
            onClick={(e) => {
              e.stopPropagation();
              onLeaderBoardClick(contest.id);
            }}
          >
            <MdLeaderboard size={16} />
            <span>Leaderboard</span>
          </button>
        )}

        {type === "live" && (
          <>
            <button
              title="Edit Time"
              className="px-3 py-1.5 rounded-lg bg-bg-tertiary text-text-secondary hover:bg-bg-hover hover:text-text-primary border border-border-primary text-xs font-semibold transition cursor-pointer flex items-center gap-1 shadow-xs"
              onClick={(e) => {
                e.stopPropagation();
                onLiveEditClick(contest.id);
              }}
            >
              <EditIcon size={14} />
              <span>Time</span>
            </button>
            <button
              title="Leaderboard"
              className="px-3 py-1.5 rounded-lg bg-brand-light text-brand-primary hover:bg-brand-primary hover:text-white border border-brand-border/40 text-xs font-semibold transition cursor-pointer flex items-center gap-1 shadow-xs"
              onClick={(e) => {
                e.stopPropagation();
                onLeaderBoardClick(contest.id);
              }}
            >
              <MdLeaderboard size={16} />
              <span>Leaderboard</span>
            </button>
          </>
        )}

        {type === "upcoming" && (
          <>
            <button
              title="Edit Contest"
              className="px-3 py-1.5 rounded-lg bg-bg-tertiary text-text-secondary hover:bg-bg-hover hover:text-text-primary border border-border-primary text-xs font-semibold transition cursor-pointer flex items-center gap-1 shadow-xs"
              onClick={(e) => {
                e.stopPropagation();
                onEditClick(contest);
              }}
            >
              <EditIcon size={14} />
              <span>Edit</span>
            </button>
            <button
              title="Delete Contest"
              className="px-3 py-1.5 rounded-lg bg-status-danger-bg text-status-danger hover:bg-status-danger hover:text-white border border-status-danger/30 text-xs font-semibold transition cursor-pointer flex items-center gap-1 shadow-xs"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteClick(contest.id);
              }}
            >
              <Trash2 size={14} />
              <span>Delete</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
});

export default AdminContestCard;
