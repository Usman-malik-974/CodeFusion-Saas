const addQuestion=async(questionData)=> {
    try {
        const response = await fetch(`${import.meta.env.VITE_SERVER_URL}/api/questions/add`, {
      credentials: "include",
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(questionData)
        });
        if (!response.ok) {
            return { error: data.error || 'Failed to add question' };
        }
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error adding question:', error.message);
        return {
            error: "Something went wrong.",
          };
    }
}

export { addQuestion };