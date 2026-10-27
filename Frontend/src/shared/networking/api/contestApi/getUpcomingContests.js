const getUpcomingContests = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_SERVER_URL}/api/contests/getupcomingcontests`, {
      credentials: "include",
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
  
  export { getUpcomingContests };
  