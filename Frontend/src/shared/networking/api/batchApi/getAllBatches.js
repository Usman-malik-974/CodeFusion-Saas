const getAllBatches = async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_SERVER_URL}/api/batches`,
      {
      credentials: "include",
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error:", error);
    return {
      error: "Something went wrong.",
    };
  }
};

export { getAllBatches };
