const assignBatch = async (batchId, userIds) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_SERVER_URL}/api/batches/assign`, {
      credentials: "include",
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          batchId,
          userIds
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
  
  export { assignBatch };
  