import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '../../app/store'

const ACCESS_TOKEN_KEY = 'nexusplay-access-token'
const REFRESH_TOKEN_KEY = 'nexusplay-refresh-token'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
}

const initialState: AuthState = {
  accessToken: localStorage.getItem(ACCESS_TOKEN_KEY),
  refreshToken: localStorage.getItem(REFRESH_TOKEN_KEY),
}

interface Credentials {
  accessToken: string
  refreshToken: string
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<Credentials>) => {
      state.accessToken = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken

      localStorage.setItem(ACCESS_TOKEN_KEY, action.payload.accessToken)
      localStorage.setItem(REFRESH_TOKEN_KEY, action.payload.refreshToken)
    },
    logout: (state) => {
      state.accessToken = null
      state.refreshToken = null

      localStorage.removeItem(ACCESS_TOKEN_KEY)
      localStorage.removeItem(REFRESH_TOKEN_KEY)
    },
  },
})

export const { setCredentials, logout } = authSlice.actions

export const selectAccessToken = (state: RootState) => state.auth.accessToken
export const selectRefreshToken = (state: RootState) => state.auth.refreshToken
export const selectIsAuthenticated = (state: RootState) => Boolean(state.auth.accessToken)

export default authSlice.reducer