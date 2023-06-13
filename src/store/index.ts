import { configureStore } from "@reduxjs/toolkit";
import digitalMan from "./modules/digitalMan";
import player from "./modules/player";
export const store = configureStore({
  reducer: {
    digitalMan,
    player,
    // 这里放入各个模块
  },
  // middleware: (getDefaultMiddleware) =>
  //     getDefaultMiddleware({
  //         serializableCheck: false,
  //     }),
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
