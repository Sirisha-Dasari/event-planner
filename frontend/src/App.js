import Profile from './pages/Profile/Profile';
import NotificationsPage from './pages/Notifications/NotificationsPage';

function App() {
    return (
        <Router>
            <AuthProvider>
                <Routes>
                    <Route path="/profile" element={
                        <PrivateRoute>
                            <Profile />
                        </PrivateRoute>
                    } />
                    <Route path="/notifications" element={
                        <PrivateRoute>
                            <NotificationsPage />
                        </PrivateRoute>
                    } />
                </Routes>
            </AuthProvider>
        </Router>
    );
} 