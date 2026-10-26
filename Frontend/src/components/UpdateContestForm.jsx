import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import CustomDropdown from "./CustomDropdown";
import { createContest } from "../shared/networking/api/contestApi/createContest";
import { getContestQuestions } from "../shared/networking/api/contestApi/getContestQuestions";
import React from "react";
import { updateContest } from "../shared/networking/api/contestApi/updateContest";
import { validateContestId } from "../shared/networking/api/contestApi/validateContestId"

const validationSchema = Yup.object({
    name: Yup.string()
        .trim()
        .required("Contest Name is required")
        .min(3, "Contest Name must be at least 3 characters"),

    code: Yup.string()
        .trim()
        .required("Contest Code is required"),

    startTime: Yup.date()
        .required("Start Time is required")
        .typeError("Invalid date")
        .min(new Date(), "Start Time must be in the future"),

    endTime: Yup.date()
        .required("End Time is required")
        .typeError("Invalid date")
        .min(Yup.ref("startTime"), "End Time must be after Start Time"),

    duration: Yup.number()
        .required("Duration is required")
        .positive("Duration must be a positive number")
        .integer("Duration must be an integer")
        .min(5, "Duration must be at least 5 minutes")
        .max(360, "Duration cannot exceed 6 hours"),

    link: Yup.string().trim().required("Link cannot be empty")
});

const UpdateContestForm = React.memo(({ onClose, questions, onUpdate, prevData }) => {
    const [selectedQuestions, setSelectedQuestions] = useState([]);
    const [checkingLink, setCheckingLink] = useState(false);
    const [linkAvailable, setLinkAvailable] = useState(null);


    const formik = useFormik({
        initialValues: {
            name: prevData?.name || "",
            code: prevData?.code || "",
            startTime: prevData?.startTime
                ? new Date(prevData.startTime).toISOString().slice(0, 16)
                : "",
            endTime: prevData?.endTime
                ? new Date(prevData.endTime).toISOString().slice(0, 16)
                : "",
            duration: prevData?.duration || "",
            link: prevData?.link || ""
        },
        validationSchema,
        onSubmit: async (values) => {
            const payload = { id: prevData.id, ...values, selectedQuestions };
            if (!linkAvailable) {
                toast.error("Link not Available");
                return;
            }

            console.log(payload);


            const res = await updateContest(payload);
            if (res.error) {
                toast.error(res.error);
                return;
            }
            onUpdate(res.contest);
            toast.success(res.message);
            onClose();
        },
    });
    // console.log(prevData);
    useEffect(() => {
        // console.log("form rendered due to prev");
        async function getQuestions() {
            let data = await getContestQuestions(prevData.id);
            // console.log(data.questions);
            setSelectedQuestions(() => {
                const questionIds = data.questions.map((q, idx) => {
                    return q.id;
                })
                return questionIds;
            });
        }
        getQuestions();
    }, [prevData])
    // useEffect(() => {
    //     console.log("form rendered duto ques")

    // }, [questions])
    // useEffect(() => {
    //     console.log("form rendered dut onUpdate")
    // }, [onUpdate])
    // useEffect(() => {
    //     console.log("form rendered du to onclose")
    // }, [onClose])

    useEffect(() => {
        if (
            !formik.values.link ||
            formik.values.link === prevData?.link
        ) {
            setLinkAvailable(true);
            return;
        }

        const timeout = setTimeout(async () => {
            try {
                setCheckingLink(true);

                const res = await validateContestId(formik.values.link);

                if (res.err) {
                    setLinkAvailable(true);
                } else {
                    setLinkAvailable(false);
                    formik.setFieldError("link", "This link is already taken");
                }
            } catch (err) {
                console.error(err);
            } finally {
                setCheckingLink(false);
            }
        }, 600);

        return () => clearTimeout(timeout);
    }, [formik.values.link]);





    return (
        <div className="w-full text-text-primary relative">
            {/* Close Button */}
            <button
                onClick={onClose}
                className="absolute top-0 right-0 text-text-muted hover:text-text-primary p-1.5 rounded-lg hover:bg-bg-hover transition-colors text-xl font-bold cursor-pointer"
                aria-label="Close"
            >
                ✕
            </button>

            <h2 className="text-2xl font-bold mb-6 text-center text-text-primary">
                Update Contest
            </h2>

            <form className="space-y-4" onSubmit={formik.handleSubmit}>
                {/* Contest Name */}
                <div>
                    <label className="block text-xs font-semibold text-text-secondary mb-1">
                        Contest Name
                    </label>
                    <input
                        {...formik.getFieldProps("name")}
                        type="text"
                        placeholder="Enter contest name"
                        className={`w-full px-3.5 py-2.5 bg-bg-input text-text-primary placeholder:text-text-muted border rounded-xl text-sm focus:outline-none ${
                            formik.touched.name && formik.errors.name
                                ? "border-status-danger"
                                : "border-border-primary focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20"
                        }`}
                    />
                    {formik.touched.name && formik.errors.name && (
                        <p className="text-status-danger text-xs mt-1">
                            {formik.errors.name}
                        </p>
                    )}
                </div>

                <div>
                    <label className="block text-xs font-semibold text-text-secondary mb-1">
                        Contest Code
                    </label>
                    <input
                        {...formik.getFieldProps("code")}
                        type="text"
                        placeholder="Enter contest code"
                        className={`w-full px-3.5 py-2.5 bg-bg-input text-text-primary placeholder:text-text-muted border rounded-xl text-sm focus:outline-none ${
                            formik.touched.code && formik.errors.code
                                ? "border-status-danger"
                                : "border-border-primary focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20"
                        }`}
                    />
                    {formik.touched.code && formik.errors.code && (
                        <p className="text-status-danger text-xs mt-1">
                            {formik.errors.code}
                        </p>
                    )}
                </div>

                {/* Grid: Start Time & End Time */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-text-secondary mb-1">
                            Start Time
                        </label>
                        <input
                            {...formik.getFieldProps("startTime")}
                            type="datetime-local"
                            className={`w-full px-3.5 py-2.5 bg-bg-input text-text-primary border rounded-xl text-sm focus:outline-none ${
                                formik.touched.startTime && formik.errors.startTime
                                    ? "border-status-danger"
                                    : "border-border-primary focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20"
                            }`}
                        />
                        {formik.touched.startTime && formik.errors.startTime && (
                            <p className="text-status-danger text-xs mt-1">
                                {formik.errors.startTime}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-text-secondary mb-1">
                            End Time
                        </label>
                        <input
                            {...formik.getFieldProps("endTime")}
                            type="datetime-local"
                            className={`w-full px-3.5 py-2.5 bg-bg-input text-text-primary border rounded-xl text-sm focus:outline-none ${
                                formik.touched.endTime && formik.errors.endTime
                                    ? "border-status-danger"
                                    : "border-border-primary focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20"
                            }`}
                        />
                        {formik.touched.endTime && formik.errors.endTime && (
                            <p className="text-status-danger text-xs mt-1">
                                {formik.errors.endTime}
                            </p>
                        )}
                    </div>
                </div>

                {/* Duration */}
                <div>
                    <label className="block text-xs font-semibold text-text-secondary mb-1">
                        Duration (in minutes)
                    </label>
                    <input
                        {...formik.getFieldProps("duration")}
                        type="number"
                        placeholder="60"
                        className={`w-full px-3.5 py-2.5 bg-bg-input text-text-primary placeholder:text-text-muted border rounded-xl text-sm focus:outline-none ${
                            formik.touched.duration && formik.errors.duration
                                ? "border-status-danger"
                                : "border-border-primary focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20"
                        }`}
                    />
                    {formik.touched.duration && formik.errors.duration && (
                        <p className="text-status-danger text-xs mt-1">
                            {formik.errors.duration}
                        </p>
                    )}
                </div>

                {/* Link */}
                <div>
                    <label className="block text-xs font-semibold text-text-secondary mb-1">
                        Custom Link (Optional)
                    </label>
                    <input
                        {...formik.getFieldProps("link")}
                        type="text"
                        placeholder="Custom Link"
                        className={`w-full px-3.5 py-2.5 bg-bg-input text-text-primary placeholder:text-text-muted border rounded-xl text-sm focus:outline-none ${
                            formik.touched.link && formik.errors.link
                                ? "border-status-danger"
                                : linkAvailable === true
                                ? "border-status-success"
                                : "border-border-primary focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20"
                        }`}
                    />

                    {checkingLink && (
                        <p className="text-xs text-text-muted mt-1">Checking availability...</p>
                    )}

                    {!checkingLink && linkAvailable === true && !formik.errors.link && (
                        <p className="text-xs text-status-success mt-1">Link is available ✅</p>
                    )}

                    {formik.errors.link && (
                        <p className="text-status-danger text-xs mt-1">
                            {formik.errors.link}
                        </p>
                    )}
                </div>

                {/* Questions */}
                <div>
                    <label className="block text-xs font-semibold text-text-secondary mb-1">
                        Add Questions
                    </label>

                    <CustomDropdown
                        questions={questions}
                        selectedQuestions={selectedQuestions}
                        onAdd={(qIds) => {
                            const newSelection = Array.isArray(qIds) ? qIds : [qIds];
                            setSelectedQuestions([...new Set([...selectedQuestions, ...newSelection])]);
                        }}
                    />

                    {/* Selected Questions */}
                    <div className="mt-3 space-y-2">
                        {selectedQuestions.map((id) => {
                            const q = questions.find((q) => q.id === id);
                            return (
                                <div
                                    key={id}
                                    className="flex justify-between items-center bg-bg-tertiary border border-border-primary px-3 py-2 rounded-xl text-xs font-medium"
                                >
                                    <span className="text-text-primary">{q?.title}</span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedQuestions(selectedQuestions.filter((qid) => qid !== id))
                                        }
                                        className="text-status-danger hover:opacity-80 font-semibold cursor-pointer"
                                    >
                                        Remove
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        className="w-full py-2.5 bg-brand-primary hover:bg-brand-hover text-white rounded-xl text-sm font-semibold transition cursor-pointer shadow-xs hover:shadow-md"
                    >
                        Save Contest
                    </button>
                </div>
            </form>
        </div>
    );
});

export default UpdateContestForm;
