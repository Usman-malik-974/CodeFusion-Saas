const refreshAccessToken = async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_SERVER_URL}/api/auth/refresh`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      return { ok: false, status: response.status };
    }

    const data = await response.json();
    return { ok: true, status: response.status, data };
  } catch (error) {
    console.error("Token Refresh Error:", error);
    return { ok: false, status: 500, error: "Failed to refresh token" };
  }
};

export { refreshAccessToken };
