const deleteQuestion = async (id) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_SERVER_URL}/api/questions/${id}`, {
      credentials: "include",
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
      },
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        return { error: data.error || 'Failed to delete question' };
      }
  
      return data;
    } catch (error) {
      console.error('Error:', error);
      return { error: 'Something went wrong.' };
    }
  };
  
  export { deleteQuestion };
  