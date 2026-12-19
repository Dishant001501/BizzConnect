
import adminAPI from "./adminService";

// Fetch users by role, search and pagination
export const getAllUsers = async ({
  role = "user",
  search = "",
  page = 1,
  limit = 10,
  signal,
} = {}) => {
  const response = await adminAPI.get("/users", {
    params: {
      role,
      search,
      page,
      limit,
    },
    signal,
  });

  return response.data;
};

// Delete user and associated data
export const deleteUser = async (id) => {
  const response = await adminAPI.delete(
    `/users/${encodeURIComponent(id)}`
  );

  return response.data;
};
