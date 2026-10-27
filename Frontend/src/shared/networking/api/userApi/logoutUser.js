const logoutUser = async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_SERVER_URL}/api/auth/logout`,
      {
        method: "POST",
        credentials: "include",
      }
    );
    return await response.json();
  } catch (error) {
    console.error("Logout Error:", error);
    return { error: "Something went wrong." };
  }
};

export { logoutUser };
