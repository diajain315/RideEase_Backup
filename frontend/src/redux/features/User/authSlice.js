import { createSlice } from "@reduxjs/toolkit";
import {
  userLogin,
  googleLogin,
  userRegister,
  userAll,
  LoggedInUser,
  editUserById,
  getUserById,
  deleteUserById,
  forgotPassword,
  sendOtp,
  addLicense,
} from "./authAction";
import jwt from "jwt-decode";

// Initialize userToken and hydrated userInfo from local storage
const userToken = localStorage.getItem("userToken")
  ? localStorage.getItem("userToken")
  : null;

let storedUserInfo = null;
try {
  const rawUserInfo = localStorage.getItem("userInfo");
  storedUserInfo = rawUserInfo ? JSON.parse(rawUserInfo) : null;
} catch (error) {
  localStorage.removeItem("userInfo");
  storedUserInfo = null;
}

let userInfo = null;
try {
  const decoded = userToken ? jwt(userToken) : null;
  if (decoded) {
    userInfo =
      storedUserInfo &&
      (!storedUserInfo._id || String(storedUserInfo._id) === String(decoded._id))
        ? { ...decoded, ...storedUserInfo }
        : decoded;
  }
} catch (error) {
  console.error("Invalid token:", error);
  localStorage.removeItem("userToken");
  localStorage.removeItem("userInfo");
  userInfo = null;
}

const initialState = {
  loading: false,
  userInfo: userInfo,
  userToken: userToken,
  error: null,
  success: false,
  users: [],
  userById: null,
};

const authSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    logout: (state) => {
      localStorage.removeItem("userToken");
      localStorage.removeItem("userInfo");
      localStorage.removeItem("userId");
      localStorage.removeItem("serverInstanceId");
      sessionStorage.clear();
      state.loading = false;
      state.userInfo = null;
      state.userToken = null;
      state.error = null;
      state.users = [];
      state.success = false;
    },
    setCredentials: (state, { payload }) => {
      state.userInfo = payload.data;
    },
    clearFields: (state) => {
      state.success = false;
      state.loading = false;
      state.error = null;
      state.userById = null;
    },
  },
  extraReducers: {
    // Send OTP
    [sendOtp.pending]: (state) => {
      state.loading = true;
      state.error = null;
    },
    [sendOtp.fulfilled]: (state) => {
      state.loading = false;
      state.success = true;
    },
    [sendOtp.rejected]: (state, { payload }) => {
      state.loading = false;
      state.error = payload;
    },

    // register user
    [userRegister.pending]: (state) => {
      state.loading = true;
      state.error = null;
    },
    [userRegister.fulfilled]: (state, { payload }) => {
      state.loading = false;
      state.success = true;
    },
    [userRegister.rejected]: (state, { payload }) => {
      state.loading = false;
      state.error = payload;
    },

    // login user
    [userLogin.pending]: (state) => {
      state.loading = true;
      state.error = null;
    },
    [userLogin.fulfilled]: (state, { payload }) => {
      try {
        state.loading = false;
        state.success = true;
        state.userInfo = payload.user;
        state.userToken = payload.token;
        localStorage.setItem("userToken", payload.token);
        if (payload.serverInstanceId) {
          localStorage.setItem("serverInstanceId", payload.serverInstanceId);
        }
        
        // ✅ Store userInfo with role in localStorage
        const userData = {
          name: payload.user.name,
          email: payload.user.email,
          _id: payload.user._id,
          role: payload.user.role || 0,
          gender: payload.user.gender || "",
          phone: payload.user.phone || "",
          avatar: payload.user.avatar || "",
          hasLicense: Boolean(payload.user.hasLicense ?? payload.user.licenseNumber),
          licenseNumber: payload.user.licenseNumber || "",
        };
        localStorage.setItem("userInfo", JSON.stringify(userData));
      } catch (error) {
        state.loading = false;
        state.error = "Invalid token received";
      }
    },
    [userLogin.rejected]: (state, { payload }) => {
      state.loading = false;
      state.error = payload;
    },

    // google login user
    [googleLogin.pending]: (state) => {
      state.loading = true;
      state.error = null;
    },
    [googleLogin.fulfilled]: (state, { payload }) => {
      try {
        state.loading = false;
        state.success = true;
        state.userInfo = payload.user;
        state.userToken = payload.token;
        localStorage.setItem("userToken", payload.token);
        if (payload.serverInstanceId) {
          localStorage.setItem("serverInstanceId", payload.serverInstanceId);
        }

        const userData = {
          name: payload.user.name,
          email: payload.user.email,
          _id: payload.user._id,
          role: payload.user.role || 0,
          gender: payload.user.gender || "",
          phone: payload.user.phone || "",
          avatar: payload.user.avatar || "",
          hasLicense: Boolean(payload.user.hasLicense ?? payload.user.licenseNumber),
          licenseNumber: payload.user.licenseNumber || "",
        };
        localStorage.setItem("userInfo", JSON.stringify(userData));
      } catch (error) {
        state.loading = false;
        state.error = "Invalid token received";
      }
    },
    [googleLogin.rejected]: (state, { payload }) => {
      state.loading = false;
      state.error = payload;
    },

    // forget-Password user
    [forgotPassword.pending]: (state) => {
      state.loading = true;
      state.error = null;
    },
    [forgotPassword.fulfilled]: (state, { payload }) => {
      try {
        state.loading = false;
        state.userInfo = payload.user;
        state.userToken = payload.token;
        state.success = true;
        if (payload.token) {
          localStorage.setItem("userToken", payload.token);
          if (payload.serverInstanceId) {
            localStorage.setItem("serverInstanceId", payload.serverInstanceId);
          }
          
          // ✅ Store userInfo with role in localStorage
          const userData = {
            name: payload.user.name,
            email: payload.user.email,
            _id: payload.user._id,
            role: payload.user.role || 0,
            gender: payload.user.gender || "other",
          phone: payload.user.phone || "",
          avatar: payload.user.avatar || ""
          };
          localStorage.setItem("userInfo", JSON.stringify(userData));
        }
      } catch (error) {
        state.loading = false;
        state.error = "Invalid token received";
      }
    },
    [forgotPassword.rejected]: (state, { payload }) => {
      state.loading = false;
      state.error = payload;
    },

    //all the users
    [userAll.pending]: (state) => {
      state.loading = true;
      state.error = null;
    },
    [userAll.fulfilled]: (state, { payload }) => {
      state.loading = false;
      state.users = payload;
    },
    [userAll.rejected]: (state, { payload }) => {
      state.loading = false;
      state.error = payload;
    },

    // get logged in user
    [LoggedInUser.pending]: (state) => {
      state.loading = true;
      state.error = null;
    },
    [LoggedInUser.fulfilled]: (state, { payload }) => {
      state.loading = false;
      state.userInfo = payload;
      state.success = true;
      state.error = null;
      
      // ✅ Store userInfo with role in localStorage
      const userData = {
        name: payload.name,
        email: payload.email,
        _id: payload._id,
        role: payload.role || 0,
        gender: payload.gender || "",
        phone: payload.phone || "",
        avatar: payload.avatar || "",
        hasLicense: Boolean(payload.hasLicense ?? payload.licenseNumber),
        licenseNumber: payload.licenseNumber || "",
      };
      localStorage.setItem("userInfo", JSON.stringify(userData));
    },
    [LoggedInUser.rejected]: (state, { payload }) => {
      state.loading = false;
      state.error = payload;
      state.userInfo = null;
      localStorage.removeItem("userInfo");
    },

    // update driving license
    [addLicense.pending]: (state) => {
      state.loading = true;
      state.error = null;
    },
    [addLicense.fulfilled]: (state, { payload }) => {
      state.loading = false;
      const updatedUser = payload?.user || payload;
      if (updatedUser) {
        state.userInfo = {
          ...state.userInfo,
          ...updatedUser,
          hasLicense: true,
        };
        const existing = localStorage.getItem("userInfo")
          ? JSON.parse(localStorage.getItem("userInfo"))
          : {};
        localStorage.setItem(
          "userInfo",
          JSON.stringify({
            ...existing,
            ...updatedUser,
            hasLicense: true,
          })
        );
      }
    },
    [addLicense.rejected]: (state, { payload }) => {
      state.loading = false;
      state.error = payload;
    },

    //all the users by id
    [getUserById.pending]: (state) => {
      state.loading = true;
      state.error = null;
    },
    [getUserById.fulfilled]: (state, { payload }) => {
      state.loading = false;
      state.userById = payload;
    },
    [getUserById.rejected]: (state, { payload }) => {
      state.loading = false;
      state.error = payload;
    },

    //update user
    [editUserById.pending]: (state) => {
      state.loading = true;
      state.error = null;
    },
    [editUserById.fulfilled]: (state, { payload }) => {
      state.loading = false;
      state.success = true;
      const updated = payload?.user || payload;
      if (updated && state.userInfo && String(state.userInfo._id) === String(updated._id)) {
        state.userInfo = {
          ...state.userInfo,
          ...updated,
        };
        const existing = localStorage.getItem("userInfo")
          ? JSON.parse(localStorage.getItem("userInfo"))
          : {};
        localStorage.setItem(
          "userInfo",
          JSON.stringify({ ...existing, ...updated })
        );
      }
    },
    [editUserById.rejected]: (state, { payload }) => {
      state.loading = false;
      state.error = payload;
    },

    // delete user
    [deleteUserById.pending]: (state) => {
      state.loading = true;
      state.error = null;
    },
    [deleteUserById.fulfilled]: (state, { payload }) => {
      state.loading = false;
      state.success = true;
      if (state.users) {
        state.users = state.users.filter((u) => u._id !== payload?.id);
      }
    },
    [deleteUserById.rejected]: (state, { payload }) => {
      state.loading = false;
      state.error = payload;
    },
  },
});

export const { logout, setCredentials, clearFields } = authSlice.actions;
export default authSlice.reducer;
