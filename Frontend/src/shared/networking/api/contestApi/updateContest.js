const updateContest=async(contestData)=> {
    try {
        const response = await fetch(`${import.meta.env.VITE_SERVER_URL}/api/contests/update`, {
      credentials: "include",
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(contestData)
        });
        const result = await response.json();
        // console.log("Api res", result);
        if (!response.ok) {
            return { error: result.error || 'Failed to update Contest' };
        }
        return result;
    } catch (error) {
        console.error('Error updating contest:', error.message);
        return {
            error: "Something went wrong.",
          };
    }
}

export { updateContest };