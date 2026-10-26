import React, { useEffect, useState } from "react";
import { getContestLeaderboard } from "../shared/networking/api/contestApi/getContestLeaderboard";
import { toast } from "react-toastify";
import socket from "../shared/soket";
import { FaEye } from "react-icons/fa";
import { Download, ArrowLeft, Trophy, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import PlayerAnalysis from "../components/PlayerAnalysis";
import { CiWarning } from "react-icons/ci";
import HashLoader from "react-spinners/HashLoader";

const LeaderBoard = React.memo(() => {
  const [leaderBoardData, setLeaderBoardData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showPlayerAnalysis, setShowPlayerAnalysis] = useState(false);
  const [playerAnalysisData, setPlayerAnalysisData] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();
  const contestId = location?.state?.contestId;

  // Fetch leaderboard initially
  useEffect(() => {
    const getLeaderboard = async (id) => {
      if (!id) return;
      setIsLoading(true);
      try {
        const res = await getContestLeaderboard(id);
        if (res.error) {
          toast.error(res.error);
          return;
        }
        setLeaderBoardData(res.leaderboard || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    getLeaderboard(contestId);
  }, [contestId]);

  // Setup socket listener
  useEffect(() => {
    if (!contestId) return;
    socket.emit("joinContestRoom", { id: contestId });

    const handleLeaderboardChange = ({ leaderboard }) => {
      setLeaderBoardData(leaderboard);
    };
    socket.on("leaderboard-changed", handleLeaderboardChange);

    return () => {
      socket.off("leaderboard-changed", handleLeaderboardChange);
      socket.emit("leaveContestRoom", { id: contestId });
    };
  }, [contestId]);

  // Handle view button
  const handleView = async (userId) => {
    setShowPlayerAnalysis(true);
    setPlayerAnalysisData({ userId, contestId });
  };

  // Close player analysis
  const handleCloseAnalysis = () => {
    setShowPlayerAnalysis(false);
    setPlayerAnalysisData(null);
  };

  // Download leaderboard
  const handleDownload = () => {
    const filename = prompt("Enter file name:", "leaderboard.xlsx");
    if (!filename) return;
    const downloadData = leaderBoardData.map((l) => ({
      ["Rank"]: l.rank,
      ["Name"]: l.name,
      ["Email"]: l.email,
      ["Solved Questions"]: l.solvedCount,
      ["Total Questions"]: l.totalQuestions,
      ["Obtained Marks"]: l.obtainedMarks,
      ["Total Marks"]: l.totalMarks,
      ["Time Taken"]: `${Math.floor(l.totalTime / 3600)
        .toString()
        .padStart(2, "0")} : ${Math.floor((l.totalTime % 3600) / 60)
          .toString()
          .padStart(2, "0")} : ${Math.round((l.totalTime % 60), 2).toString().padStart(2, "0")}`,
      ["Full Screen Change"]: Math.floor(parseInt(l.fullScreenSwitch) / 2),
      ["Tab Switch"]: Math.floor(parseInt(l.tabSwitch) / 2)
    }));
    const worksheet = XLSX.utils.json_to_sheet(downloadData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(data, filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary p-4 lg:p-8 flex flex-col">
      {/* Player Analysis Modal */}
      {showPlayerAnalysis && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="relative bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl w-full max-w-4xl p-6 max-h-[90vh] overflow-y-auto no-scrollbar">
            <button
              onClick={handleCloseAnalysis}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <PlayerAnalysis playerAnalysisData={playerAnalysisData} />
          </div>
        </div>
      )}

      {/* Header controls */}
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-primary bg-bg-tertiary text-text-secondary hover:text-text-primary hover:border-brand-primary text-xs font-semibold transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-brand-primary" />
          <h1 className="text-2xl font-black text-text-primary tracking-tight">Contest Leaderboard</h1>
        </div>

        <button
          className="flex items-center gap-1.5 bg-status-success-bg text-status-success-text border border-status-success-border text-xs font-semibold px-3.5 py-1.5 rounded-xl hover:opacity-90 transition cursor-pointer shadow-sm"
          onClick={handleDownload}
        >
          <Download size={14} />
          <span>Export Excel</span>
        </button>
      </div>

      {/* Leaderboard Table Card */}
      <div className="max-w-7xl w-full mx-auto bg-bg-secondary border border-border-primary shadow-sm rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border-primary text-xs">
            <thead className="bg-bg-tertiary text-left uppercase font-semibold text-text-muted">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Participant</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3 text-center">Marks</th>
                <th className="px-4 py-3 text-center">Solved</th>
                <th className="px-4 py-3">Time Taken</th>
                <th className="px-4 py-3 text-center">Violations</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border-primary bg-bg-secondary text-text-primary">
              {leaderBoardData && leaderBoardData.length > 0 ? (
                leaderBoardData.map((player, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-bg-tertiary/40 transition"
                  >
                    <td className="px-4 py-3 font-bold">
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-black ${
                        player.rank === 1
                          ? "bg-amber-400/20 text-amber-500 border border-amber-400/40"
                          : player.rank === 2
                          ? "bg-slate-300/30 text-slate-400 border border-slate-400/40"
                          : player.rank === 3
                          ? "bg-amber-700/20 text-amber-600 border border-amber-600/40"
                          : "text-text-muted"
                      }`}>
                        {player.rank}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-text-primary">{player.name}</td>
                    <td className="px-4 py-3 text-text-secondary">{player.email}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="font-bold text-text-primary">
                        {player.obtainedMarks}
                      </span>
                      <span className="text-text-muted font-normal"> / {player.totalMarks}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="font-semibold text-brand-primary">
                        {player.solvedCount}
                      </span>
                      <span className="text-text-muted"> / {player.totalQuestions || "—"}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-text-secondary">
                      {player.totalTime === 0
                        ? "—"
                        : `${Math.floor(player.totalTime / 3600)
                            .toString()
                            .padStart(2, "0")}:${Math.floor(
                            (player.totalTime % 3600) / 60
                          )
                            .toString()
                            .padStart(2, "0")}:${Math.round(
                              player.totalTime % 60
                            )
                              .toString()
                              .padStart(2, "0")}`}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {(() => {
                        const count = Math.floor(parseInt(player.fullScreenSwitch || 0) / 2) + Math.floor(parseInt(player.tabSwitch || 0) / 2);
                        return (
                          <div className="inline-flex items-center gap-1">
                            <span className={`font-semibold ${count > 5 ? "text-status-danger-text" : "text-text-muted"}`}>
                              {count}
                            </span>
                            {count > 5 && (
                              <CiWarning className="text-status-danger-text" size={16} title="Excessive violations" />
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleView(player.userId)}
                        className="inline-flex items-center gap-1 py-1 px-3 rounded-lg text-xs font-semibold bg-brand-primary hover:bg-brand-secondary text-white transition cursor-pointer shadow-sm hover:shadow"
                      >
                        <FaEye size={13} />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : isLoading ? (
                <tr>
                  <td colSpan="8" className="px-6 py-16 text-center">
                    <div className="flex items-center justify-center">
                      <HashLoader color="#3B82F6" size={60} />
                    </div>
                  </td>
                </tr>
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    className="px-6 py-12 text-center text-text-muted italic"
                  >
                    No participants on leaderboard yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
});

export default LeaderBoard;
