const assignQuestiontoBatch = async (questionId, batchId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_SERVER_URL}/api/questions/assigntobatch`, {
      credentials: "include",
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          questionId,
          batchId
        }),
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error:", error);
      return {
        error: "Something went wrong.",
      };
    }
  };
  
  export { assignQuestiontoBatch };
  