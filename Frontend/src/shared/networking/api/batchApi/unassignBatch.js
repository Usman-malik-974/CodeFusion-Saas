const unassignBatch = async (batchId, userId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_SERVER_URL}/api/batches/unassign`, {
      credentials: "include",
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          batchId,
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
  
  export { unassignBatch };
  