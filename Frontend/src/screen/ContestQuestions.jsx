import { useLocation, useNavigate } from "react-router-dom";
import { getContestQuestions } from "../shared/networking/api/contestApi/getContestQuestions";
import { getContestTime } from "../shared/networking/api/contestApi/getContestTime";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { MdFullscreen } from "react-icons/md";
import { SiTicktick } from "react-icons/si";
import ContestTimer from "../components/ContestTimer";
import { useDispatch, useSelector } from "react-redux";
import { setContestQuestions } from "../app/slices/contestQuestionsSlice";
import socket from "../shared/soket";
import { submitContest } from "../shared/networking/api/contestApi/submitContest";
import HashLoader from "react-spinners/HashLoader";

const ContestQuestions = () => {
    const location = useLocation();
    const id = location?.state?.id;
    const contestQuestions = useSelector((state) => state.contestQuestions.contestQuestions[id] || []);
    const [questions, setQuestions] = useState(contestQuestions);
    const [isLoading, setIsLoading] = useState(contestQuestions.length === 0);
    const [showFullScreenPopup, setShowFullScreenPopup] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();


    // const goFullScreen = () => {
    //     const elem = document.documentElement;
    //     if (elem.requestFullscreen) {
    //         elem.requestFullscreen();
    //     } else if (elem.webkitRequestFullscreen) { /* Safari */
    //         elem.webkitRequestFullscreen();
    //     } else if (elem.msRequestFullscreen) { /* IE11 */
    //         elem.msRequestFullscreen();
    //     }
    //     sessionStorage.setItem("fullscreen",true);
    // };




    // // Show full screen popup only if contest id exists
    // useEffect(() => {
    //     const isFullscreen=sessionStorage.getItem("fullscreen");
    //     if(isFullscreen){
    //         goFullScreen()
    //         return;
    //     }
    //     if (id) setShowFullScreenPopup(true);

    // }, [id]);

    // 1️⃣ Function to enter fullscreen
    const goFullScreen = () => {
        const elem = document.documentElement;
        if (elem.requestFullscreen) {
            elem.requestFullscreen();
        } else if (elem.webkitRequestFullscreen) { // Safari
            elem.webkitRequestFullscreen();
        } else if (elem.msRequestFullscreen) { // IE11
            elem.msRequestFullscreen();
        }
        sessionStorage.setItem("fullscreen", "true");
    };

    useEffect(() => {
        const handleFullScreenChange = () => {
            if (!document.fullscreenElement) {
                console.log("🚨 User exited fullscreen");
                sessionStorage.removeItem("fullscreen");
                setShowFullScreenPopup(true); // Show popup again if needed
            }
        };

        document.addEventListener("fullscreenchange", handleFullScreenChange);

        return () => {
            document.removeEventListener("fullscreenchange", handleFullScreenChange);
        };
    }, []);

    // 3️⃣ Show popup or go fullscreen on mount/contest start
    useEffect(() => {
        const isFullscreen = sessionStorage.getItem("fullscreen");

        if (isFullscreen) {
            goFullScreen(); // Continue fullscreen if previously active
            return;
        }

        if (id) setShowFullScreenPopup(true); // Ask to go fullscreen
    }, [id]);


    useEffect(() => {

        const handleFullScreenChange = () => {
            // setfullscreenchange((prev) => prev + 1);

            socket.emit("fullScreenChange", { contestId, token })
        }
        const handleTabSwitch = () => {
            // settabswitch((prev) => prev + 1);
            socket.emit("tabSwitch", { contestId, token })
        }
        document.addEventListener("fullscreenchange", handleFullScreenChange);
        document.addEventListener("webkitfullscreenchange", handleFullScreenChange);
        document.addEventListener("visibilitychange", handleTabSwitch);
        window.addEventListener("blur", handleTabSwitch);

        return () => {
            document.removeEventListener("fullscreenchange", handleFullScreenChange);
            document.removeEventListener("webkitfullscreenchange", handleFullScreenChange);
            document.removeEventListener("visibilitychange", handleTabSwitch);
            window.removeEventListener("blur", handleTabSwitch);
        };
    }, [])


    useEffect(() => {
        if (!id) return;
        socket.emit("joinContestRoom", { id });
        // socket.on("contest-time-increased", ({ contestId, addedSeconds }) => {
        //     console.log("Increase by", addedSeconds);
        //     console.log(contestId);
        // })
        // socket.on("contest-ended", ({ contestId }) => {
        //     console.log("Ended ", contestId);
        // })
        return () => {
            socket.emit("leaveContestRoom", { id });
        }
    }, [id]);

    // Fetch questions only if id exists
    useEffect(() => {
        if (!id) return;

        // const existingQuestionsObj = contestQuestions.find(item => item[id]);
        if (contestQuestions.length > 0) {
            // Use questions from Redux if already fetched
            setQuestions(contestQuestions);
            return;
        }

        async function fetchContestQuestions() {
            setIsLoading(true);
            try {
                const result = await getContestQuestions(id);
                if (result.error) {
                    toast.error(result.error);
                    navigate(-1);
                    return;
                }

                // Store in Redux: { [contestId]: questions }
                dispatch(setContestQuestions({ [id]: result.questions }));
                setQuestions(result.questions); // update local state
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        }

        fetchContestQuestions();
    }, [id, contestQuestions, dispatch, navigate]);



    if (!id) {
        return (
            <div className="flex items-center justify-center h-screen w-full bg-gray-100">
                <h1 className="text-xl font-semibold text-gray-700">
                    No Contest Selected
                </h1>
            </div>
        );
    }

    const handleSubmit = async () => {
        // console.log("submitted", id);
        if (!window.confirm("Are you sure?")) {
            return;
        }
        const res = await submitContest(id);
        if (res.error) {
            toast.error(res.error);
            return;
        }
        toast.success(res.message);
        navigate("/feedback");
    }

    return (
        <div className="min-h-screen w-full relative flex items-start justify-center bg-bg-primary text-text-primary p-4 lg:p-8">
            {showFullScreenPopup && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center z-50 p-4">
                    <div className="bg-bg-secondary border border-border-primary rounded-2xl p-6 flex flex-col items-center gap-4 shadow-2xl max-w-sm text-center">
                        <p className="text-text-primary font-bold text-lg">
                            You need to switch to Full Screen to continue
                        </p>
                        <button
                            onClick={() => {
                                setShowFullScreenPopup(false);
                                goFullScreen();
                            }}
                            className="flex items-center gap-2 bg-brand-primary hover:bg-brand-secondary text-white px-5 py-2.5 rounded-xl font-semibold shadow transition cursor-pointer"
                        >
                            <MdFullscreen className="w-5 h-5" /> Full Screen
                        </button>
                    </div>
                </div>
            )}

            <ContestTimer id={id} />

            <div className="w-full max-w-2xl mt-16 lg:mt-20">
                <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-xl overflow-hidden p-6">
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-border-primary">
                        <div>
                            <h2 className="text-xl font-bold text-text-primary">Contest Problems</h2>
                            <p className="text-xs text-text-muted">Select a question to begin coding or submit when finished.</p>
                        </div>
                    </div>

                    {/* Questions List */}
                    <div className="space-y-3 mb-6">
                        {isLoading ? (
                            <div className="flex items-center justify-center py-16">
                                <HashLoader color="#3B82F6" size={60} />
                            </div>
                        ) : questions.length > 0 ? (
                            questions.map((q, idx) => (
                                <div
                                    key={q.id}
                                    className="flex items-center justify-between bg-bg-tertiary border border-border-primary rounded-xl p-4 transition-all hover:border-brand-primary/50"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <span className="w-6 h-6 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold text-xs">
                                            {idx + 1}
                                        </span>
                                        <p className="font-semibold text-sm text-text-primary flex items-center gap-2">
                                            {q.title}
                                            {q.done && (
                                                <SiTicktick className="text-status-success-text" />
                                            )}
                                        </p>
                                    </div>
                                    <button
                                        className="bg-brand-primary hover:bg-brand-secondary text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer shadow-sm hover:shadow"
                                        onClick={() => navigate('/question', { state: { questionData: q, contestId: id } })}
                                    >
                                        Solve
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-10 text-text-muted text-sm">
                                No questions found for this contest.
                            </div>
                        )}
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end pt-4 border-t border-border-primary">
                        <button
                            className="bg-status-success-bg text-status-success-text border border-status-success-border font-bold px-6 py-2.5 rounded-xl text-xs hover:opacity-90 transition cursor-pointer shadow-sm"
                            onClick={handleSubmit}
                        >
                            Submit Contest
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContestQuestions;