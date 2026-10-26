import { useState, useEffect } from "react";

const CustomDropdown = ({ questions, selectedQuestions, onAdd }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [tempSelected, setTempSelected] = useState([]);

  const getDifficultyBadgeColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case "easy":
        return "bg-status-success-bg text-status-success border border-status-success/30";
      case "medium":
        return "bg-status-warning-bg text-status-warning border border-status-warning/30";
      case "hard":
        return "bg-status-danger-bg text-status-danger border border-status-danger/30";
      default:
        return "bg-bg-tertiary text-text-muted border border-border-primary";
    }
  };

  useEffect(() => {
    if (open) {
      setTempSelected(selectedQuestions);
    }
  }, [open, selectedQuestions]);

  const filteredQuestions = questions.filter((q) => {
    const titleMatch = q.title.toLowerCase().includes(search.toLowerCase());
    const tagsMatch = q.tags.some((tag) =>
      tag.toLowerCase().includes(search.toLowerCase())
    );
    return titleMatch || tagsMatch;
  });

  const toggleSelect = (qId) => {
    if (tempSelected.includes(qId)) {
      setTempSelected(tempSelected.filter((id) => id !== qId));
    } else {
      setTempSelected([...tempSelected, qId]);
    }
  };

  const handleAddSelected = () => {
    if (tempSelected.length > 0) {
      const unique = Array.from(new Set([...selectedQuestions, ...tempSelected]));
      onAdd(unique);
      setTempSelected([]);
      setOpen(false);
      setSearch("");
    }
  };

  return (
    <div className="relative w-full">
      {/* Dropdown button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex justify-between items-center border border-border-primary px-3.5 py-2.5 rounded-xl bg-bg-input text-text-primary text-sm shadow-xs hover:border-brand-primary transition-all cursor-pointer"
      >
        {selectedQuestions.length > 0 ? (
          <span className="font-medium text-text-primary">
            {selectedQuestions.length} question(s) selected
          </span>
        ) : (
          <span className="text-text-muted">Select questions...</span>
        )}
        <span className="text-xs text-text-muted ml-2">▼</span>
      </button>

      {/* Dropdown menu */}
      {open && (
        <div className="absolute z-30 mt-2 w-full bg-bg-secondary border border-border-primary rounded-xl shadow-xl max-h-72 overflow-y-auto flex flex-col text-text-primary animate-fadeIn">
          {/* Search bar + Add button */}
          <div className="p-2 border-b border-border-primary flex gap-2 bg-bg-tertiary/40">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions or tags..."
              className="flex-1 px-3 py-1.5 bg-bg-input text-text-primary placeholder:text-text-muted border border-border-primary rounded-lg text-xs focus:outline-none focus:border-brand-primary"
            />
            <button
              onClick={handleAddSelected}
              disabled={tempSelected.length === 0}
              className="px-3 py-1.5 bg-brand-primary text-white rounded-lg text-xs font-semibold hover:bg-brand-hover disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
            >
              Add Selected
            </button>
          </div>

          {/* Question list */}
          <div className="overflow-y-auto divide-y divide-border-primary">
            {filteredQuestions.map((q) => {
              const isSelected = tempSelected.includes(q.id);
              return (
                <div
                  key={q.id}
                  onClick={() => toggleSelect(q.id)}
                  className={`px-3.5 py-2.5 cursor-pointer flex justify-between items-center transition-colors text-xs ${
                    isSelected ? "bg-brand-light text-brand-primary font-semibold" : "hover:bg-bg-hover text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      readOnly
                      className="rounded border-border-primary text-brand-primary"
                    />
                    <span>{q.title}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {q.tags.slice(0, 2).map((tag, i) => (
                      <span
                        key={i}
                        className="bg-bg-tertiary text-text-secondary border border-border-primary px-1.5 py-0.5 rounded-full text-[10px]"
                      >
                        {tag}
                      </span>
                    ))}
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${getDifficultyBadgeColor(
                        q.difficulty
                      )}`}
                    >
                      {q.difficulty}
                    </span>
                  </div>
                </div>
              );
            })}

            {filteredQuestions.length === 0 && (
              <div className="p-4 text-text-muted text-center text-xs">
                No matching questions found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDropdown;
