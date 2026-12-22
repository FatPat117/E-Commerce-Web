import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { jwtDecode } from "jwt-decode";
import api from "../../api/api";

const getErrorMessage = (err, fallbackMessage = "Request failed") => {
        return err?.response?.data?.message || err?.message || fallbackMessage;
};

// Admin login
export const admin_login = createAsyncThunk("auth/admin_login", async (data, { rejectWithValue, fulfillWithValue }) => {
        try {
                const response = await api.post("/auth/admin-login", data, {
                        withCredentials: true,
                });
                const { token } = response.data.data;
                localStorage.setItem("accessToken", token);

                return fulfillWithValue(response.data); // trả về data
        } catch (err) {
                return rejectWithValue(getErrorMessage(err, "Admin login failed"));
        }
});

// Seller register
export const seller_register = createAsyncThunk(
        "auth/seller_register",
        async (data, { rejectWithValue, fulfillWithValue }) => {
                try {
                        const response = await api.post("/auth/seller-register", data, {
                                withCredentials: true,
                        });

                        const { token } = response.data.data;
                        localStorage.setItem("accessToken", token);
                        // console.log(response.data);

                        return fulfillWithValue(response.data); // trả về data
                } catch (err) {
                        return rejectWithValue(getErrorMessage(err, "Seller register failed"));
                }
        }
);

// Seller login
export const seller_login = createAsyncThunk(
        "auth/seller_login",
        async (data, { rejectWithValue, fulfillWithValue }) => {
                try {
                        const response = await api.post("/auth/seller-login", data, {
                                withCredentials: true,
                        });
                        const { token } = response.data.data;
                        localStorage.setItem("accessToken", token);
                        // console.log(response.data);

                        return fulfillWithValue(response.data); // trả về data
                } catch (err) {
                        return rejectWithValue(getErrorMessage(err, "Seller login failed"));
                }
        }
);

// Get user info
export const get_user_info = createAsyncThunk(
        "auth/get_user_info",
        async (data, { rejectWithValue, fulfillWithValue }) => {
                try {
                        const response = await api.get("/auth/get-user", {
                                withCredentials: true,
                        });

                        return fulfillWithValue(response.data); // trả về data
                } catch (err) {
                        return rejectWithValue(getErrorMessage(err, "Failed to get user info"));
                }
        }
);

// Profile image upload
export const profile_image_upload = createAsyncThunk(
        "auth/profile_image_upload",
        async (formData, { rejectWithValue, fulfillWithValue }) => {
                try {
                        const response = await api.patch("/auth/profile-image-upload", formData, {
                                withCredentials: true,
                                headers: {
                                        "Content-Type": "multipart/form-data",
                                },
                        });
                        // console.log(response.data);
                        return fulfillWithValue(response.data); // trả về data
                } catch (err) {
                        return rejectWithValue(getErrorMessage(err, "Profile image upload failed"));
                }
        }
);

// Profile Info update
export const profile_info_update = createAsyncThunk(
        "auth/profile_info_update",
        async (data, { rejectWithValue, fulfillWithValue }) => {
                try {
                        const response = await api.patch("/auth/profile-info-update", data, {
                                withCredentials: true,
                        });
                        // console.log(response.data);
                        return fulfillWithValue(response.data); // trả về data
                } catch (err) {
                        return rejectWithValue(getErrorMessage(err, "Profile update failed"));
                }
        }
);

// Logout
export const logout = createAsyncThunk(
        "auth/logout",
        async ({ navigate, role }, { rejectWithValue, fulfillWithValue }) => {
                try {
                        const response = await api.post(
                                "/auth/logout",
                                {},
                                {
                                        withCredentials: true,
                                }
                        );
                        localStorage.removeItem("accessToken");
                        if (role === "admin") {
                                navigate("/admin/login");
                        } else {
                                navigate("/login");
                        }
                        return fulfillWithValue(response.data);
                } catch (err) {
                        // Logout local state even when token/cookie is expired on server.
                        localStorage.removeItem("accessToken");
                        if (role === "admin") {
                                navigate("/admin/login");
                        } else {
                                navigate("/login");
                        }
                        return rejectWithValue(err?.response?.data?.message || "Logout failed");
                }
        }
);

// Change password
export const change_password = createAsyncThunk(
        "auth/change_password",
        async (data, { rejectWithValue, fulfillWithValue }) => {
                try {
                        const response = await api.post("/auth/change-password", data, {
                                withCredentials: true,
                        });
                        // console.log(response.data);
                        return fulfillWithValue(response.data);
                } catch (err) {
                        return rejectWithValue(getErrorMessage(err, "Change password failed"));
                }
        }
);
const returnRole = (token) => {
        if (token) {
                const decodedToken = jwtDecode(token);
                const expireTime = new Date(decodedToken.exp * 1000);

                if (new Date() > expireTime) {
                        localStorage.removeItem("accessToken");
                        return null;
                }

                return decodedToken.data.role;
        } else {
                return null;
        }
};

/** Tránh ghi userInfo từ response get-user cũ (hoàn thành sau khi đã đổi tài khoản / token). */
const getUserIdFromToken = (token) => {
        if (!token) return null;
        try {
                const decoded = jwtDecode(token);
                const id = decoded?.data?._id;
                return id != null ? String(id) : null;
        } catch {
                return null;
        }
};

const initialState = {
        successMessage: "",
        errorMessage: "",
        loader: false,
        userInfo: null,
        role: returnRole(localStorage.getItem("accessToken")),
        token: localStorage.getItem("accessToken"),
};
export const authReducer = createSlice({
        name: "auth",
        initialState,
        reducers: {
                messageClear: (state) => {
                        state.successMessage = "";
                        state.errorMessage = "";
                },
        },
        extraReducers: (builder) => {
                // Admin_login
                builder.addCase(admin_login.pending, (state) => {
                        state.loader = true;
                        state.userInfo = null;
                });
                builder.addCase(admin_login.fulfilled, (state, action) => {
                        state.loader = false;
                        state.token = action.payload.data.token;
                        state.successMessage = action.payload.message;
                        state.role = returnRole(action.payload.data.token);
                        state.errorMessage = "";
                });
                builder.addCase(admin_login.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });

                // Seller register
                builder.addCase(seller_register.pending, (state) => {
                        state.loader = true;
                });
                builder.addCase(seller_register.fulfilled, (state, action) => {
                        state.loader = false;
                        state.token = action.payload.data.token;
                        state.userInfo = action.payload.data.newSeller;
                        state.successMessage = action.payload.message;
                        state.role = returnRole(action.payload.data.token);
                        state.errorMessage = "";
                });
                builder.addCase(seller_register.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });

                // Seller login
                builder.addCase(seller_login.pending, (state) => {
                        state.loader = true;
                        state.userInfo = null;
                });
                builder.addCase(seller_login.fulfilled, (state, action) => {
                        state.loader = false;
                        state.token = action.payload.data.token;
                        state.successMessage = action.payload.message;
                        state.errorMessage = "";
                        state.role = returnRole(action.payload.data.token);
                });
                builder.addCase(seller_login.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });

                // Get user info
                builder.addCase(get_user_info.pending, (state) => {
                        state.loader = true;
                });
                builder.addCase(get_user_info.fulfilled, (state, action) => {
                        state.loader = false;
                        if (!state.token) return;
                        const tokenId = getUserIdFromToken(state.token);
                        const payloadUser = action.payload?.data;
                        const resId = payloadUser?._id != null ? String(payloadUser._id) : null;
                        if (tokenId && resId && tokenId !== resId) return;
                        state.userInfo = payloadUser;
                        state.successMessage = action.payload.message;
                        state.errorMessage = "";
                });
                builder.addCase(get_user_info.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });

                // Profile image upload
                builder.addCase(profile_image_upload.pending, (state) => {
                        state.loader = true;
                });
                builder.addCase(profile_image_upload.fulfilled, (state, action) => {
                        state.loader = false;
                        state.userInfo.image = action.payload.data.seller;
                        state.successMessage = action.payload.message;
                });
                builder.addCase(profile_image_upload.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });

                // Profile Info update
                builder.addCase(profile_info_update.pending, (state) => {
                        state.loader = true;
                });
                builder.addCase(profile_info_update.fulfilled, (state, action) => {
                        state.loader = false;
                        state.successMessage = action.payload.message;
                        state.userInfo = action.payload.data.seller;
                });
                builder.addCase(profile_info_update.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });

                // Seller Change Password
                builder.addCase(change_password.pending, (state) => {
                        state.loader = true;
                });
                builder.addCase(change_password.fulfilled, (state, action) => {
                        state.loader = false;
                        state.successMessage = action.payload.message;
                });
                builder.addCase(change_password.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });

                // Logout
                builder.addCase(logout.pending, (state) => {
                        state.loader = true;
                });
                builder.addCase(logout.fulfilled, (state, action) => {
                        state.loader = false;
                        state.token = null;
                        state.role = null;
                        state.userInfo = null;
                        state.errorMessage = "";
                        state.successMessage = action.payload?.message || "Logout successful";
                });
                builder.addCase(logout.rejected, (state, action) => {
                        state.loader = false;
                        state.token = null;
                        state.role = null;
                        state.userInfo = null;
                        state.successMessage = "";
                        state.errorMessage = action.payload || "";
                });
        },
});

export const { messageClear } = authReducer.actions;
export default authReducer.reducer;
