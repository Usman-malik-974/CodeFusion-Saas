const updateBatchName = async (id, batchName) => {
  try {

    const response = await fetch(
      `${import.meta.env.VITE_SERVER_URL}/api/batches/${id}`,
      {
      credentials: "include",
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ batchName }), // ✅ send updated name
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return { error: data.error || "Failed to update batch name" };
    }

    return data;
  } catch (error) {
    console.error("Error:", error);
    return { error: "Something went wrong." };
  }
};

export { updateBatchName };
