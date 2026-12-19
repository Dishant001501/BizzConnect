
import adminAPI from "./adminService";

export const getAllEnquiries = async ({
    search = "",
    page = 1,
    limit = 10,
    signal,
} = {}) => {
    const response = await adminAPI.get("/enquiries", {
        params: {
            search,
            page,
            limit,
        },
        signal,
    });

    return response.data;
};
