import React, { useState, useEffect } from 'react';
import AddQuestionForm from './AddQuestionForm';
import { X, Search, Plus, Eye, UserPlus, Trash2 } from 'lucide-react';
import { addQuestion } from '../shared/networking/api/questionApi/addQuestion';
import { toast } from 'react-toastify';
import { getAllQuestions } from '../shared/networking/api/questionApi/getAllQuestions';
import { HashLoader } from 'react-spinners';
import { useSelector, useDispatch } from "react-redux";
import { setQuestionsList } from '../app/slices/questionsSlice';
import { deleteQuestion } from '../shared/networking/api/questionApi/deleteQuestion';
import { useNavigate } from 'react-router-dom';

const QuestionBank = () => {
   const questionsList = useSelector((state) => state.questions.questionsList);
   const [questions, setQuestions] = useState([]);
   const [searchInput, setSearchInput] = useState('');
   const [showAddForm, setShowAddForm] = useState(false);
   const [isLoading, setIsLoading] = useState(questionsList.length === 0);
   const [showPopUp, setShowPopUp] = useState(false);
   const [selectedQuestion, setSelectedQuestion] = useState({ index: null, id: null });
   const dispatch = useDispatch();
   const navigate = useNavigate();

   useEffect(() => {
      const fetchQuestions = async () => {
         setIsLoading(true);
         try {
            const res = await getAllQuestions();
            
            if (res.status && res.status === 403) {
               toast.error("Unauthorized Access");
               navigate("/login");
               return;
            }
            if (res.error) {
               toast.error(res.error);
            } else {
               setQuestions(res.questions);
               dispatch(setQuestionsList(res.questions));
            }
         } catch (err) {
            toast.error("Something went wrong");
         } finally {
            setIsLoading(false);
         }
      };
      if (questionsList.length === 0) {
         fetchQuestions();
      } else {
         setQuestions(questionsList);
      }
   }, []);

   const handleSearch = (e) => {
      setSearchInput(e.target.value.toLowerCase());
   };

   const getDifficultyBadgeColor = (difficulty) => {
      switch (difficulty?.toLowerCase()) {
         case 'easy':
            return 'bg-status-success-bg text-status-success border border-status-success/30';
         case 'medium':
            return 'bg-status-warning-bg text-status-warning border border-status-warning/30';
         case 'hard':
            return 'bg-status-danger-bg text-status-danger border border-status-danger/30';
         default:
            return 'bg-bg-tertiary text-text-muted border border-border-primary';
      }
   };

   const handleDelete = async (index, id) => {
      try {
         const res = await deleteQuestion(id);
         if (res.error) {
            toast.error(res.error);
            return;
         }
         const updatedQuestions = questions.filter((_, i) => i !== index);
         setQuestions(updatedQuestions);
         dispatch(setQuestionsList(updatedQuestions));
         toast.success("Question deleted successfully!");
      } catch (err) {
         toast.error("Something went wrong");
      }
   };

   const handleViewClick = (id) => {
      navigate('/admin/question', {
         state: {
            questionId: id,
         }
      });
   };

   const filteredQuestions = questions.filter((q) =>
      q.title.toLowerCase().includes(searchInput) ||
      q.tags.some((tag) => tag.toLowerCase().includes(searchInput))
   );

   return (
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
         {/* Modal: Add Question */}
         {showAddForm && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-xs z-50 p-4">
               <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto relative no-scrollbar animate-fadeIn">
                  <button
                     className="absolute top-5 right-5 text-text-muted hover:text-text-primary p-1.5 rounded-lg hover:bg-bg-hover transition-colors cursor-pointer"
                     onClick={() => setShowAddForm(false)}
                     aria-label="Close"
                  >
                     <X size={20} />
                  </button>
                  <AddQuestionForm
                     onClose={() => setShowAddForm(false)}
                     onSubmit={async (newQuestion) => {
                        try {
                           const res = await addQuestion(newQuestion);
                           if (res.error) {
                              toast.error(res.error);
                              return;
                           }
                           setShowAddForm(false);
                           setQuestions((prev) => [...prev, res.question]);
                           dispatch(setQuestionsList([...questions, res.question]));
                           toast.success(res.message);
                        } catch (e) {
                           toast.error('Some Internal Error occurred');
                        }
                     }}
                  />
               </div>
            </div>
         )}

         {/* Header Title & Top Controls */}
         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
               <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
                  Question Bank
               </h2>
               <p className="text-sm text-text-secondary mt-0.5">
                  Manage coding challenges, test cases, and difficulty levels
               </p>
            </div>

            <div className="flex items-center gap-3">
               <div className="relative flex-1 sm:w-72">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                  <input
                     type="text"
                     placeholder="Search questions or tags..."
                     className="w-full pl-10 pr-4 py-2 bg-bg-secondary text-text-primary placeholder:text-text-muted border border-border-primary rounded-xl text-sm focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 shadow-xs"
                     value={searchInput}
                     onChange={handleSearch}
                  />
               </div>

               <button
                  className="bg-brand-primary hover:bg-brand-hover text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer shrink-0"
                  onClick={() => setShowAddForm(true)}
               >
                  <Plus size={16} />
                  <span>Add Question</span>
               </button>
            </div>
         </div>

         {isLoading && (
            <div className="flex items-center justify-center h-64">
               <HashLoader color="#3B82F6" size={60} />
            </div>
         )}

         {/* Questions Table */}
         {!isLoading && questions.length > 0 && (
            <div className="bg-bg-secondary rounded-2xl border border-border-primary shadow-xs overflow-hidden">
               <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-border-primary text-left text-sm">
                     <thead className="bg-bg-tertiary/60 text-xs font-semibold uppercase text-text-secondary tracking-wider border-b border-border-primary">
                        <tr>
                           <th className="px-5 py-3.5 whitespace-nowrap">#</th>
                           <th className="px-5 py-3.5 whitespace-nowrap">Title</th>
                           <th className="px-5 py-3.5 whitespace-nowrap">Tags</th>
                           <th className="px-5 py-3.5 whitespace-nowrap">Difficulty</th>
                           <th className="px-5 py-3.5 whitespace-nowrap text-center">Action</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-border-primary text-text-primary">
                        {filteredQuestions.map((question, index) => (
                           <tr 
                              key={question.id} 
                              className="hover:bg-bg-hover/80 transition-colors duration-150 even:bg-bg-tertiary/20"
                           >
                              <td className="px-6 py-4 font-mono text-xs text-text-muted">{index + 1}</td>
                              <td className="px-6 py-4 font-semibold text-text-primary">
                                 {question.title}
                              </td>
                              <td className="px-6 py-4">
                                 <div className="flex flex-wrap gap-1.5">
                                    {question.tags.map((tag, tagIndex) => (
                                       <span
                                          key={tagIndex}
                                          className="bg-brand-light text-brand-primary border border-brand-border/40 px-2 py-0.5 rounded-full text-xs font-medium"
                                       >
                                          {tag}
                                       </span>
                                    ))}
                                 </div>
                              </td>
                              <td className="px-6 py-4">
                                 <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getDifficultyBadgeColor(question.difficulty)}`}>
                                    {question.difficulty}
                                 </span>
                              </td>
                              <td className="px-6 py-4">
                                 <div className="flex gap-2 justify-center">
                                    <button
                                       onClick={() => handleViewClick(question.id)}
                                       className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-light text-brand-primary hover:bg-brand-primary hover:text-white border border-brand-border/40 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-xs"
                                    >
                                       <Eye size={14} />
                                       <span>View</span>
                                    </button>

                                    <button
                                       onClick={() =>
                                          navigate("assign", {
                                             state: { questionID: question.id },
                                          })
                                       }
                                       className="flex items-center gap-1.5 px-3 py-1.5 bg-status-success-bg text-status-success hover:bg-status-success hover:text-white border border-status-success/30 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-xs"
                                    >
                                       <UserPlus size={14} />
                                       <span>Assign</span>
                                    </button>

                                    <button
                                       onClick={() => {
                                          setShowPopUp(true);
                                          setSelectedQuestion({ index, id: question.id });
                                       }}
                                       className="flex items-center gap-1.5 px-3 py-1.5 bg-status-danger-bg text-status-danger hover:bg-status-danger hover:text-white border border-status-danger/30 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-xs"
                                    >
                                       <Trash2 size={14} />
                                       <span>Delete</span>
                                    </button>
                                 </div>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
         )}

         {!isLoading && questions.length === 0 && (
            <div className="text-center py-16 bg-bg-secondary border border-border-primary rounded-2xl">
               <h3 className="text-lg font-semibold text-text-muted">No questions found</h3>
               <p className="text-sm text-text-secondary mt-1">Get started by creating your first challenge.</p>
            </div>
         )}

         {/* Delete Confirmation Popup */}
         {showPopUp && (
            <div className="fixed inset-0 flex justify-center items-center bg-black/60 backdrop-blur-xs z-50 p-4">
               <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center relative animate-fadeIn">
                  <button
                     onClick={() => setShowPopUp(false)}
                     className="absolute top-4 right-4 text-text-muted hover:text-text-primary p-1 rounded-lg"
                     aria-label="Close"
                  >
                     <X size={18} />
                  </button>
                  <div className="w-12 h-12 rounded-full bg-status-danger-bg text-status-danger flex items-center justify-center mx-auto mb-3">
                     <Trash2 size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-text-primary mb-1">
                     Delete Question?
                  </h3>
                  <p className="text-xs text-text-secondary mb-6">
                     This action cannot be undone. All associated submissions and assignments will be affected.
                  </p>
                  <div className="flex gap-3 justify-center">
                     <button
                        className="px-4 py-2 rounded-xl border border-border-primary text-text-secondary hover:bg-bg-hover text-sm font-semibold transition-colors cursor-pointer"
                        onClick={() => setShowPopUp(false)}
                     >
                        Cancel
                     </button>
                     <button
                        className="px-4 py-2 rounded-xl bg-status-danger hover:opacity-90 text-white text-sm font-semibold transition-all cursor-pointer shadow-xs"
                        onClick={() => {
                           handleDelete(selectedQuestion.index, selectedQuestion.id);
                           setShowPopUp(false);
                        }}
                     >
                        Confirm Delete
                     </button>
                  </div>
               </div>
            </div>
         )}
      </div>
   );
};

export default QuestionBank;
