import { useFormik } from "formik";
import * as Yup from "yup";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import CustomDropdown from "./CustomDropdown";
import { createContest } from "../shared/networking/api/contestApi/createContest";
import { useNavigate } from "react-router-dom";
import { validateContestId } from "../shared/networking/api/contestApi/validateContestId";

const validationSchema = Yup.object({
    contestName: Yup.string()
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

    link: Yup.string().trim()
});

const CreateContestForm = ({ onClose, questions, onCreate }) => {
    const [selectedQuestions, setSelectedQuestions] = useState([]);
    const [submitted, setSubmitted] = useState(false);
    const [checkingLink, setCheckingLink] = useState(false);
    const [linkAvailable, setLinkAvailable] = useState(null);
    const navigate = useNavigate();

    const formik = useFormik({
        initialValues: {
            contestName: "",
            code: "",
            startTime: "",
            endTime: "",
            duration: "",
            link: "",
        },
        validationSchema,
        onSubmit: async (values) => {
            // console.log({
            //     ...values,
            //     selectedQuestions,
            // });
            if (values.link && linkAvailable === false) {
                toast.error("Please choose a unique link");
                return;
            }
            if (selectedQuestions.length == 0) {
                alert("Please select at least one Question");
                return;
            }
            setSubmitted(true);
            const res = await createContest({
                ...values,
                selectedQuestions,
            });
            if (res.error) {
                toast.error(res.error);
            }
            else {
                console.log(res.contest);
                onCreate(res.contest);
                toast.success(res.message);
            }
            setSubmitted(false);
            //from here res.contest will be set to the Contest Component
            onClose();
        },
    });

    useEffect(() => {
        // ✅ if link is empty → optional → skip everything
        if (!formik.values.link || formik.values.link.trim() === "") {
            setLinkAvailable(null);
            setCheckingLink(false);
            formik.setFieldError("link", undefined);
            return;
        }

        const timeout = setTimeout(async () => {
            try {
                setCheckingLink(true);

                const res = await validateContestId(formik.values.link.trim());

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
        <div className="w-full text-gray-900 relative">
            {/* Close Button */}
            <button
                onClick={onClose}
                // we can make it stick and add flloat right properlty to adjust this cross in right because sticky dont support right-x directly 
                className="absolute right-0 top-0  text-gray-500 hover:text-red-500 text-2xl font-bold"
            >
                ✕
            </button>

            <h2 className="text-3xl font-bold mb-6 text-center text-blue-500">
                Create Contest
            </h2>

            <form className="space-y-4" onSubmit={formik.handleSubmit}>
                {/* Contest Name */}
                <div>
                    <label className="block text-gray-700 font-medium mb-1">
                        Contest Name
                    </label>
                    <input
                        {...formik.getFieldProps("contestName")}
                        type="text"
                        placeholder="Enter contest name"
                        className={`w-full px-3 py-2 border ${formik.touched.contestName && formik.errors.contestName
                            ? "border-red-500"
                            : "border-gray-300"
                            } rounded-md focus:ring-2 focus:ring-blue-500`}
                    />
                    {formik.touched.contestName && formik.errors.contestName && (
                        <p className="text-red-500 text-sm mt-1">
                            {formik.errors.contestName}
                        </p>
                    )}
                </div>


                <div>
                    <label className="block text-gray-700 font-medium mb-1">
                        Contest Code
                    </label>
                    <input
                        {...formik.getFieldProps("code")}
                        type="text"
                        placeholder="Enter contest Code"
                        className={`w-full px-3 py-2 border ${formik.touched.code && formik.errors.code
                            ? "border-red-500"
                            : "border-gray-300"
                            } rounded-md focus:ring-2 focus:ring-blue-500`}
                    />
                    {formik.touched.code && formik.errors.code && (
                        <p className="text-red-500 text-sm mt-1">
                            {formik.errors.code}
                        </p>
                    )}
                </div>

                {/* Questions */}
                <div>
                    <label className="block text-gray-700 font-medium mb-1">
                        Add Questions
                    </label>

                    <CustomDropdown
                        questions={questions}
                        selectedQuestions={selectedQuestions}
                        onAdd={(qIds) => {
                            // Merge multiple new IDs at once, prevent duplicates
                            const newSelection = [...new Set([...selectedQuestions, ...qIds])];
                            setSelectedQuestions(newSelection);
                        }}
                    />


                    {/* Selected Questions */}
                    <div className="mt-3 space-y-2">
                        {selectedQuestions.map((id) => {
                            const q = questions.find((q) => q.id === id);
                            return (
                                <div
                                    key={id}
                                    className="flex justify-between items-center bg-gray-100 px-3 py-2 rounded-md"
                                >
                                    <span>{q?.title}</span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedQuestions(selectedQuestions.filter((qid) => qid !== id))
                                        }
                                        className="text-red-500 hover:underline"
                                    >
                                        Remove
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                </div>

                {/* Start Time */}
                <div>
                    <label className="block text-gray-700 font-medium mb-1">
                        Start Time
                    </label>
                    <input
                        {...formik.getFieldProps("startTime")}
                        type="datetime-local"
                        className={`w-full px-3 py-2 border ${formik.touched.startTime && formik.errors.startTime
                            ? "border-red-500"
                            : "border-gray-300"
                            } rounded-md focus:ring-2 focus:ring-blue-500`}
                    />
                    {formik.touched.startTime && formik.errors.startTime && (
                        <p className="text-red-500 text-sm mt-1">
                            {formik.errors.startTime}
                        </p>
                    )}
                </div>

                {/* End Time */}
                <div>
                    <label className="block text-gray-700 font-medium mb-1">
                        End Time
                    </label>
                    <input
                        {...formik.getFieldProps("endTime")}
                        type="datetime-local"
                        className={`w-full px-3 py-2 border ${formik.touched.endTime && formik.errors.endTime
                            ? "border-red-500"
                            : "border-gray-300"
                            } rounded-md focus:ring-2 focus:ring-blue-500`}
                    />
                    {formik.touched.endTime && formik.errors.endTime && (
                        <p className="text-red-500 text-sm mt-1">
                            {formik.errors.endTime}
                        </p>
                    )}
                </div>

                {/* Duration */}
                <div>
                    <label className="block text-gray-700 font-medium mb-1">
                        Duration (in minutes)
                    </label>
                    <input
                        {...formik.getFieldProps("duration")}
                        type="number"
                        placeholder="60"
                        className={`w-full px-3 py-2 border ${formik.touched.duration && formik.errors.duration
                            ? "border-red-500"
                            : "border-gray-300"
                            } rounded-md focus:ring-2 focus:ring-blue-500`}
                    />
                    {formik.touched.duration && formik.errors.duration && (
                        <p className="text-red-500 text-sm mt-1">
                            {formik.errors.duration}
                        </p>
                    )}
                </div>
                {/* Link */}
                <div>
                    <label className="block text-gray-700 font-medium mb-1">
                        Link (Optional)
                    </label>
                    <input
                        {...formik.getFieldProps("link")}
                        type="text"
                        placeholder="Custom Link"
                        className={`w-full px-3 py-2 border ${formik.touched.link && formik.errors.link
                            ? "border-red-500"
                            : linkAvailable === true
                                ? "border-green-500"
                                : "border-gray-300"
                            } rounded-md focus:ring-2 focus:ring-blue-500`}


                    />

                    {checkingLink && (
                        <p className="text-sm text-gray-500 mt-1">Checking availability...</p>
                    )}

                    {!checkingLink && linkAvailable === true && !formik.errors.link && (
                        <p className="text-sm text-green-600 mt-1">Link is available ✅</p>
                    )}


                    {formik.errors.link && (
                        <p className="text-red-500 text-sm mt-1">
                            {formik.errors.link}
                        </p>
                    )}
                </div>



                <button
                    type="submit"
                    disabled={submitted}
                    className={`bg-blue-500 text-white px-4 py-2 rounded-md shadow transition
    ${submitted
                            ? "opacity-50 cursor-not-allowed"
                            : "hover:bg-blue-600 cursor-pointer"
                        }`}
                >


                    {submitted ? "Saving..." : "Save Contest"}
                </button>
            </form>
            {/* </div> */}
        </div>
    );
};

export default CreateContestForm;
