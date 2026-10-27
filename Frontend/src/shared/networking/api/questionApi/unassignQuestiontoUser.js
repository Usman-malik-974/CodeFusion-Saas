const unassignQuestiontoUser = async (questionId, userId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_SERVER_URL}/api/questions/unassigntouser`, {
      credentials: "include",
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          questionId,
          userId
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
  
  export { unassignQuestiontoUser };
  