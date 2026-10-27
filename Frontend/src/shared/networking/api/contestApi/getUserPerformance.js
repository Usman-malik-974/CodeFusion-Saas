const getUserPerformance=async(contestId,userId)=> {
    try {
        const response = await fetch(`${import.meta.env.VITE_SERVER_URL}/api/contests/getperformance`, {
      credentials: "include",
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({contestId,userId})
        });
        const result = await response.json();
        if (!response.ok) {
            return { error: result.error || 'Failed to get performance' };
        }
        return result;
    } catch (error) {
        console.error('Error getting performance:', error.message);
        return {
            error: "Something went wrong.",
          };
    }
}

export { getUserPerformance };