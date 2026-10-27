const updateUser = async (id, updateData) => {
  console.log(updateData,id);
    try {
      const response = await fetch(`${import.meta.env.VITE_SERVER_URL}/api/users/${id}`, {
      credentials: "include",
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
      },
        body: JSON.stringify(updateData),
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        return { error: data.error || 'Failed to update user' };
      }
      console.log(data);
      return data;
    } catch (error) {
      console.error('Error:', error);
      return { error: 'Something went wrong.' };
    }
  };
  
  export { updateUser };
  