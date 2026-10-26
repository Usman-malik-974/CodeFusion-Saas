import React, { useEffect, useState } from "react";
import { getContestLeaderboard } from "../shared/networking/api/contestApi/getContestLeaderboard";
import { toast } from "react-toastify";
import socket from "../shared/soket";
import { FaEye } from "react-icons/fa";
import { Download, Trophy, X } from "lucide-react";
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import PlayerAnalysis from "./PlayerAnalysis";
import HashLoader from "react-spinners/HashLoader";

const LeaderBoard = React.memo(({ onClose, contestId }) => {
    const [leaderBoardData, setLeaderBoardData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showPlayerAnalysis, setShowPlayerAnalysis] = useState(false);
    const [playerAnalysisData, setPlayerAnalysisData] = useState(null);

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

    useEffect(() => {
        if (!contestId) return;
        socket.emit("joinContestRoom", { id: contestId });
        const handleLeaderboardChange = ({ leaderboard }) => {
            setLeaderBoardData(leaderboard);
        };
        socket.on('leaderboard-changed', handleLeaderboardChange);

        return () => {
            socket.off('leaderboard-changed', handleLeaderboardChange);
            socket.emit("leaveContestRoom", { id: contestId });
        };
    }, [contestId]);

    const handleView = (userId) => {
        setShowPlayerAnalysis(true);
        setPlayerAnalysisData({ userId, contestId });
    };

    const handleCloseAnalysis = () => {
        setShowPlayerAnalysis(false);
        setPlayerAnalysisData(null);
    };

    const handleDownload = () => {
        const filename = prompt("Enter file name:", "leaderboard.xlsx");
        if (!filename) return;
        const downloadData = leaderBoardData.map((l) => ({
            Rank: l.rank,
            Name: l.name,
            Email: l.email,
            "Solved Questions": l.solvedCount,
            "Total Questions": l.totalQuestions,
            "Obtained Marks": l.obtainedMarks,
            "Total Marks": l.totalMarks,
            "Time Taken": `${Math.floor(l.totalTime / 3600)
                .toString()
                .padStart(2, "0")} : ${Math.floor((l.totalTime % 3600) / 60)
                .toString()
                .padStart(2, "0")} : ${Math.round((l.totalTime % 60), 2).toString().padStart(2, "0")}`
        }));
        const worksheet = XLSX.utils.json_to_sheet(downloadData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(data, filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`);
    };

    return (
        <div className="relative min-h-[500px] max-h-[85vh] bg-bg-secondary text-text-primary rounded-2xl flex flex-col p-6 overflow-hidden">
            {/* Player Analysis Sub-Modal */}
            {showPlayerAnalysis && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                    <div className="relative bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl w-full max-w-4xl p-6 max-h-[90vh] overflow-y-auto no-scrollbar">
                        <button
                            onClick={handleCloseAnalysis}
                            className="absolute top-4 right-4 text-text-muted hover:text-text-primary transition cursor-pointer p-1.5 rounded-lg hover:bg-bg-tertiary"
                        >
                            <X size={20} />
                        </button>
                        <PlayerAnalysis playerAnalysisData={playerAnalysisData} />
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border-primary">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-brand-primary/10 text-brand-primary">
                        <Trophy size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-text-primary tracking-tight">Contest Leaderboard</h2>
                        <p className="text-xs text-text-muted mt-0.5">Live standings and participant rankings</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                        onClick={handleDownload}
                        className="flex items-center gap-2 bg-brand-primary hover:bg-brand-hover text-white text-xs font-medium px-3.5 py-2 rounded-xl shadow-sm transition cursor-pointer"
                    >
                        <Download size={15} />
                        <span>Export</span>
                    </button>
                    {onClose && (
                        <button
                            onClick={onClose}
                            className="text-text-muted hover:text-text-primary p-2 rounded-xl hover:bg-bg-tertiary transition cursor-pointer"
                        >
                            <X size={20} />
                        </button>
                    )}
                </div>
            </div>

            {/* Table Container */}
            <div className="mt-5 flex-1 overflow-auto rounded-xl border border-border-primary bg-bg-primary/50">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-bg-tertiary/70 text-text-secondary text-xs uppercase tracking-wider font-semibold sticky top-0 backdrop-blur-sm border-b border-border-primary">
                        <tr>
                            <th className="px-5 py-3">Rank</th>
                            <th className="px-5 py-3">Name</th>
                            <th className="px-5 py-3">Email</th>
                            <th className="px-5 py-3 text-center">Marks</th>
                            <th className="px-5 py-3 text-center">Solved</th>
                            <th className="px-5 py-3 text-center">Time Taken</th>
                            <th className="px-5 py-3 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border-primary text-sm">
                        {leaderBoardData && leaderBoardData.length > 0 ? (
                            leaderBoardData.map((player, idx) => (
                                <tr
                                    key={idx}
                                    className="hover:bg-bg-tertiary/40 transition duration-150"
                                >
                                    <td className="px-5 py-3.5">
                                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                                            player.rank === 1
                                                ? "bg-amber-500/15 text-amber-500 border border-amber-500/30"
                                                : player.rank === 2
                                                ? "bg-slate-400/15 text-slate-400 border border-slate-400/30"
                                                : player.rank === 3
                                                ? "bg-amber-700/15 text-amber-700 border border-amber-700/30"
                                                : "bg-bg-tertiary text-text-secondary"
                                        }`}>
                                            {player.rank}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 font-medium text-text-primary">{player.name}</td>
                                    <td className="px-5 py-3.5 text-text-secondary text-xs">{player.email}</td>
                                    <td className="px-5 py-3.5 text-center font-semibold text-text-primary">
                                        {player.obtainedMarks} <span className="text-xs text-text-muted font-normal">/ {player.totalMarks}</span>
                                    </td>
                                    <td className="px-5 py-3.5 text-center">
                                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-brand-primary/10 text-brand-primary">
                                            {player.solvedCount} / {player.totalQuestions}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 text-center text-xs font-mono text-text-muted">
                                        {`${Math.floor(player.totalTime / 3600)
                                            .toString()
                                            .padStart(2, "0")}:${Math.floor((player.totalTime % 3600) / 60)
                                            .toString()
                                            .padStart(2, "0")}:${Math.round((player.totalTime % 60), 2).toString().padStart(2, "0")}`}
                                    </td>
                                    <td className="px-5 py-3.5 text-center">
                                        <button
                                            onClick={() => handleView(player.userId)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white transition cursor-pointer"
                                        >
                                            <FaEye size={13} />
                                            <span>View</span>
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : isLoading ? (
                            <tr>
                                <td colSpan="7" className="px-6 py-16 text-center">
                                    <div className="flex items-center justify-center">
                                        <HashLoader color="#3B82F6" size={60} />
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            <tr>
                                <td colSpan="7" className="px-6 py-12 text-center text-text-muted italic text-sm">
                                    No participants recorded yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
});

export default LeaderBoard;
