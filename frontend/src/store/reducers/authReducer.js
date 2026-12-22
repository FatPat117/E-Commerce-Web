import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { jwtDecode } from "jwt-decode";
import api from "../../api/api";

// customer register
export const customer_register = createAsyncThunk(
        "auth/customer_register",
        async (data, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.post("/customer/customer-register", data, {
                                withCredentials: true,
                        });
                        // console.log(response.data);
                        localStorage.setItem("customerToken", response.data.data.token);
                        return fulfillWithValue(response.data);
                } catch (error) {
                        return rejectWithValue(error.response.data.message);
                }
        }
);

// customer login
export const customer_login = createAsyncThunk(
        "auth/customer_login",
        async (data, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.post("/customer/customer-login", data, {
                                withCredentials: true,
                        });
                        console.log(response.data);
                        localStorage.setItem("customerToken", response.data.data.token);
                        return fulfillWithValue(response.data);
                } catch (error) {
                        return rejectWithValue(error.response.data.message);
                }
        }
);

export const customer_google_auth = createAsyncThunk(
        "auth/customer_google_auth",
        async (googleAuthPayload, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.post(
                                "/customer/customer-google-auth",
                                googleAuthPayload,
                                {
                                        withCredentials: true,
                                }
                        );
                        localStorage.setItem("customerToken", response.data.data.token);
                        return fulfillWithValue(response.data);
                } catch (error) {
                        return rejectWithValue(error.response.data.message);
                }
        }
);

// customer logout
export const customer_logout = createAsyncThunk(
        "auth/customer_logout",
        async (data, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.post("/customer/customer-logout", data, {
                                withCredentials: true,
                        });
                        console.log(response.data);
                        localStorage.removeItem("customerToken");
                        return fulfillWithValue(response.data);
                } catch (error) {
                        return rejectWithValue(error.response.data.message);
                }
        }
);

// Generate jwt token
const decodeToken = (token) => {
        if (token) {
                const userInfo = jwtDecode(token);

                return userInfo.data;
        }
        return null;
};

const authReducer = createSlice({
        name: "auth",
        initialState: {
                loader: false,
                userInfo: decodeToken(localStorage.getItem("customerToken")),
                errorMessage: "",
                successMessage: "",
        },
        reducers: {
                messageClear(state) {
                        state.errorMessage = "";
                        state.successMessage = "";
                },
                userReset(state) {
                        state.userInfo = null;
                        state.errorMessage = "";
                        state.successMessage = "";
                },
        },
        // Customer register
        extraReducers: (builder) => {
                builder.addCase(customer_register.pending, (state) => {
                        state.loader = true;
                });
                builder.addCase(customer_register.fulfilled, (state, action) => {
                        const userInfo = decodeToken(action.payload.data.token);
                        state.loader = false;
                        state.userInfo = userInfo;
                        state.successMessage = action.payload.message;
                });
                builder.addCase(customer_register.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });

                // Customer login
                builder.addCase(customer_login.pending, (state) => {
                        state.loader = true;
                });
                builder.addCase(customer_login.fulfilled, (state, action) => {
                        const userInfo = decodeToken(action.payload.data.token);
                        state.loader = false;
                        state.userInfo = userInfo;
                        state.successMessage = action.payload.message;
                });
                builder.addCase(customer_login.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });

                // Google auth
                builder.addCase(customer_google_auth.pending, (state) => {
                        state.loader = true;
                });
                builder.addCase(customer_google_auth.fulfilled, (state, action) => {
                        const userInfo = decodeToken(action.payload.data.token);
                        state.loader = false;
                        state.userInfo = userInfo;
                        state.successMessage = action.payload.message;
                });
                builder.addCase(customer_google_auth.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });
        },
});

export default authReducer.reducer;

export const { messageClear, userReset } = authReducer.actions;
