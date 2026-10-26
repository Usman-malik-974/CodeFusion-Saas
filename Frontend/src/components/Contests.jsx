import { useState, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getAllQuestions } from "../shared/networking/api/questionApi/getAllQuestions";
import CreateContestForm from "./CreateContestForm";
import { Clock, PlayCircle, History } from "lucide-react"; // Icons
import { setQuestionsList } from '../app/slices/questionsSlice';
import { getUpcomingContests } from '../shared/networking/api/contestApi/getUpcomingContests'
import { getRecentContests } from '../shared/networking/api/contestApi/getRecentContests'
import { getLiveContests } from '../shared/networking/api/contestApi/getLiveContests'
import AdminContestCard from "./AdminContestCard";
import UpdateContestForm from "./UpdateContestForm";
import { deleteContest } from "../shared/networking/api/contestApi/deleteContest";
import { toast } from "react-toastify";
import EditLiveContestForm from "./EditLiveContestForm";
// import LeaderBoard from "./LeaderBoard";
import { endContest } from "../shared/networking/api/contestApi/endContest";
import { useNavigate } from "react-router-dom";
import HashLoader from "react-spinners/HashLoader";

const Contests = () => {
  const [activeTab, setActiveTab] = useState("live");
  const [isLoading, setIsLoading] = useState(true);
  const [previousContests, setPreviousContests] = useState([]);
  const [liveContests, setLiveContests] = useState([]);
  const [upcomingContests, setUpcomingContests] = useState([]);
  const [showCreateContestForm, setShowCreateContestForm] = useState(false);
  const [showUpdateContestForm, setShowUpdateContestForm] = useState(false);
  const [showEditLiveContestForm, setShowEditLiveContestForm] = useState(false);
  const [editLiveContestId, setEditLiveContestId] = useState(null);
  const [leaderBoardContestId, setLeaderBoardContestId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const questionsList = useSelector((state) => state.questions.questionsList);
  const [editContestData, setEditContestData] = useState(null);
  const [showLeaderBoard, setShowLeaderBoard] = useState(false);

  // When clicking edit

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await getAllQuestions();
        if (res.error) {
          console.error(res.error);
        } else {
          setQuestions(res.questions);
          dispatch(setQuestionsList(res.questions));
        }
      } catch (err) {
        console.error("Something went wrong");
      }
    };

    if (questionsList.length === 0) {
      fetchQuestions();
    } else {
      setQuestions(questionsList);
    }
  }, []);

  // useEffect(() => {
  //   async function getContests() {
  //     if (activeTab == "upcoming") {
  //       const res = await getUpcomingContests();
  //       setUpcomingContests(res.contests);
  //     }
  //     else if (activeTab == "live") {
  //       const res = await getLiveContests();
  //       setLiveContests(res.contests);
  //     }
  //     else if (activeTab == "previous") {
  //       const res = await getRecentContests();
  //       setPreviousContests(res.contests);
  //     }
  //   }
  //   getContests();
  // }, [activeTab]);

  useEffect(() => {
    async function getContests() {
      setIsLoading(true);
      try {
        const now = Date.now();

        if (activeTab === "upcoming") {
          const res = await getUpcomingContests();
          setUpcomingContests(
            res?.contests
              ? res.contests.map((contest) => {
                  const diff = new Date(contest.startTime).getTime() - now;
                  return { ...contest, timeLeft: diff > 0 ? formatDiff(diff) : "" };
                })
              : []
          );
        } else if (activeTab === "live") {
          const res = await getLiveContests();
          setLiveContests(
            res?.contests
              ? res.contests.map((contest) => {
                  const diff = new Date(contest.endTime).getTime() - now;
                  return { ...contest, timeLeft: diff > 0 ? formatDiff(diff) : "" };
                })
              : []
          );
        } else if (activeTab === "previous") {
          const res = await getRecentContests();
          setPreviousContests(res?.contests || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    getContests();
  }, [activeTab]);


  useEffect(() => {


    const updateTimers = () => {
      const now = Date.now();

      // Handle upcoming contests
      setUpcomingContests((prev) =>
        prev
          .map((contest) => {
            const startMs = new Date(contest.startTime).getTime();
            const diff = startMs - now;

            if (diff <= 0) {
              // move contest to live
              setLiveContests((live) => [
                ...live,
                { ...contest, timeLeft: "" },
              ]);
              return null; // remove from upcoming
            }

            return {
              ...contest,
              timeLeft: formatDiff(diff),
            };
          })
          .filter(Boolean)
      );

      // Handle live contests
      setLiveContests((prev) =>
        prev
          .map((contest) => {
            const endMs = new Date(contest.endTime).getTime();
            const diff = endMs - now;

            if (diff <= 0) {
              setPreviousContests((prevPrev) => [contest, ...prevPrev]);
              return null; // remove from live
            }

            return {
              ...contest,
              timeLeft: formatDiff(diff),
            };
          })
          .filter(Boolean)
      );
    };

    // 🔹 Run once immediately (so no flicker)
    updateTimers();

    // 🔹 Then keep updating every second
    const interval = setInterval(updateTimers, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const persistedActiveTab = localStorage.getItem("activeTab");
    if (persistedActiveTab) {
      setActiveTab(persistedActiveTab);
    }
  }, [])

  const formatDiff = (ms) => {
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));
    const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);

    return `${days > 0 ? days + "d " : ""}${hours}h ${minutes}m ${seconds}s`;
  };
  const handleEditClick = (contest) => {
    // console.log(contest);
    setEditContestData(contest); // pass to form
    setShowUpdateContestForm(true);
  };

  const handleUpdateFormClose = useCallback(() => {
    setShowUpdateContestForm(false);
  }, []);

  const handleUpdateUpcomingContest = useCallback((contest) => {
    setUpcomingContests((prev) => {
      return prev.map((c) => (c.id === contest.id ? contest : c));
    });
  }, []);

  const handleDeleteClick = async (id) => {
    if (window.confirm("Are you sure you want to Delete")) {
      const res = await deleteContest(id);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      setUpcomingContests((prev) => {
        return prev.filter((c) => c.id != id);
      })
      toast.success(res.message);
    }
  }

  const handleLiveEditClick = useCallback((id) => {
    setShowEditLiveContestForm(true);
    // console.log("Edit contest:", id);
    setEditLiveContestId(id);
  }, []);

  const handleLeaderBoardClick = useCallback((id) => {
    // setLeaderBoardContestId(id);
    // setShowLeaderBoard(true);
    navigate("/admin/leaderboard", { state: { contestId: id } });
  }, []);

  const handleLeaderBoardClose = useCallback(() => {
    setShowLeaderBoard(false)
  }, [])

  const handleLiveUpdateTime = useCallback((id, time) => {
    setLiveContests((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, duration: c.duration + time } // return new object for the updated contest
          : c                                     // keep others as is
      )
    );
  }, []);

  const handleEndContestClick = useCallback(async (id) => {
    let res = await endContest(id);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(res.message);
  })



  const handleSetActiveTab = useCallback((tab) => {
    localStorage.setItem("activeTab", tab);
    setActiveTab(tab);
  }, []);


  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 relative">
      {showEditLiveContestForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-xs z-50 p-4">
          <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto relative no-scrollbar animate-fadeIn text-text-primary">
            <EditLiveContestForm
              onClose={() => setShowEditLiveContestForm(false)}
              onLiveUpdateTime={handleLiveUpdateTime}
              contestId={editLiveContestId}
            />
          </div>
        </div>
      )}

      {showCreateContestForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-xs z-50 p-4">
          <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto relative no-scrollbar animate-fadeIn text-text-primary">
            <CreateContestForm
              onClose={() => setShowCreateContestForm(false)}
              onCreate={(contest) => {
                setUpcomingContests([...upcomingContests, contest]);
              }}
              questions={questions}
            />
          </div>
        </div>
      )}

      {showUpdateContestForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-xs z-50 p-4">
          <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto relative no-scrollbar animate-fadeIn text-text-primary">
            <UpdateContestForm
              onClose={handleUpdateFormClose}
              onUpdate={handleUpdateUpcomingContest}
              prevData={editContestData}
              questions={questions}
            />
          </div>
        </div>
      )}

      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Contest Management
          </h2>
          <p className="text-sm text-text-secondary mt-0.5">
            Host live coding contests, schedule upcoming events, and view leaderboard rankings
          </p>
        </div>

        <button
          className="bg-brand-primary hover:bg-brand-hover text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-xs hover:shadow transition-all cursor-pointer self-start sm:self-auto shrink-0"
          onClick={() => setShowCreateContestForm(true)}
        >
          + Create Contest
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex justify-start sm:justify-center mb-8 overflow-x-auto pb-1">
        <div className="flex bg-bg-tertiary/70 border border-border-primary rounded-xl p-1 gap-1">
          {[
            { key: "previous", label: "Previous", icon: History, activeStyle: "bg-status-danger-bg text-status-danger border-status-danger/30" },
            { key: "live", label: "Live Contests", icon: PlayCircle, activeStyle: "bg-status-success-bg text-status-success border-status-success/30" },
            { key: "upcoming", label: "Upcoming", icon: Clock, activeStyle: "bg-brand-light text-brand-primary border-brand-border/40" },
          ].map(({ key, label, icon: Icon, activeStyle }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-xs sm:text-sm transition-all cursor-pointer border
                  ${
                    active
                      ? `${activeStyle} font-semibold shadow-xs`
                      : "border-transparent text-text-secondary hover:text-text-primary hover:bg-bg-hover"
                  }`}
                onClick={() => handleSetActiveTab(key)}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-64 bg-bg-secondary border border-border-primary rounded-2xl">
            <HashLoader color="#3B82F6" size={60} />
          </div>
        ) : (
          <>
            {activeTab === "previous" &&
              (previousContests.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {previousContests.map((contest) => (
                    <AdminContestCard
                      key={contest.id}
                      contest={contest}
                      onLeaderBoardClick={handleLeaderBoardClick}
                      type="previous"
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-bg-secondary border border-border-primary rounded-2xl">
                  <h3 className="text-lg font-semibold text-text-muted">No previous contests</h3>
                  <p className="text-sm text-text-secondary mt-1">Past contests and their archived leaderboards will show up here.</p>
                </div>
              ))}

            {activeTab === "live" &&
              (liveContests.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {liveContests.map((contest) => (
                    <AdminContestCard
                      key={contest.id}
                      contest={contest}
                      onLeaderBoardClick={handleLeaderBoardClick}
                      onLiveEditClick={handleLiveEditClick}
                      onEndContestClick={handleEndContestClick}
                      type="live"
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-bg-secondary border border-border-primary rounded-2xl">
                  <h3 className="text-lg font-semibold text-text-muted">No live contests at the moment</h3>
                  <p className="text-sm text-text-secondary mt-1">Scheduled contests will automatically transition to live when their start time arrives.</p>
                </div>
              ))}

            {activeTab === "upcoming" &&
              (upcomingContests.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {upcomingContests.map((contest) => (
                    <AdminContestCard
                      key={contest.id}
                      contest={contest}
                      onEditClick={() => handleEditClick(contest)}
                      onDeleteClick={handleDeleteClick}
                      type="upcoming"
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-bg-secondary border border-border-primary rounded-2xl">
                  <h3 className="text-lg font-semibold text-text-muted">No upcoming contests scheduled</h3>
                  <p className="text-sm text-text-secondary mt-1">Click the "+ Create Contest" button above to schedule a new contest.</p>
                </div>
              ))}
          </>
        )}
      </div>
    </div>
  );
};

export default Contests;
