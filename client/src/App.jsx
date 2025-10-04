import './App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PublicRoute, LoginRoute, UserRoute, AdminRoute } from './routes';
import {
  Home, About, Functions, Signup, Login, ForgotPassword, ResetPassword, AdminLogin,
  UserHome, Chat, GroupChat, Profile, EditProfile, Settings, ChangePassword,
  MyGoals, GoalProgress, CreateGoal, EditGoal, SearchGoals, ReportGoal, Leaderboard,
  MyActivities, CreateOneOff, CreateRecurring, EditActivity, SearchActivities, ActivityDetails, ReportActivity,
  AdminHome, GoalReports, ActivityReports, RemoveGoal, RemoveActivity, RemoveUser
} from './pages';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicRoute />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="functions" element={<Functions />} />
        </Route>

        <Route path="/" element={<LoginRoute />}>
          <Route path="signup" element={<Signup />} />
          <Route path="login" element={<Login />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password/:uid/:token" element={<ResetPassword />} />
          <Route path="admin-login" element={<AdminLogin />} />
        </Route>

        <Route path="/user" element={<UserRoute />}>
          <Route index element={<UserHome />} />

          <Route path="goal">
            <Route path="my-goals" element={<MyGoals />} />
            <Route path="progress" element={<GoalProgress />} />
            <Route path="create" element={<CreateGoal />} />
            <Route path=":gid/edit" element={<EditGoal />} />
            <Route path="search" element={<SearchGoals />} />
            <Route path=":gid/report" element={<ReportGoal />} />
            <Route path="leaderboard" element={<Leaderboard />} />
          </Route>

          <Route path="activity">
            <Route path="my-activities" element={<MyActivities />} />
            <Route path="create-one-off" element={<CreateOneOff />} />
            <Route path="create-recurring" element={<CreateRecurring />} />
            <Route path=":aid/edit" element={<EditActivity />} />
            <Route path="search" element={<SearchActivities />} />
            <Route path=":aid" element={<ActivityDetails />} />
            <Route path=":aid/report" element={<ReportActivity />} />
          </Route>

          <Route path="chat" element={<Chat />} />
          <Route path="group-chat" element={<GroupChat />} />

          <Route path="profile/edit" element={<EditProfile />} />
          <Route path="profile/:uid" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
          <Route path="change-password" element={<ChangePassword />} />
        </Route>

        <Route path="/admin" element={<AdminRoute />}>
          <Route index element={<AdminHome />} />

          <Route path="reports">
            <Route path="goal" element={<GoalReports />} />
            <Route path="activity" element={<ActivityReports />} />
          </Route>

          <Route path="remove">
            <Route path="goal" element={<RemoveGoal />} />
            <Route path="activity" element={<RemoveActivity />} />
            <Route path="user" element={<RemoveUser />} />
          </Route>
        </Route>

        {/* fallback */}
        <Route path="*" element={<Navigate to="/" replace={true} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
