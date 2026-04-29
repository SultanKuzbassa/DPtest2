import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';

import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Goals from './pages/Goals';
import Statistics from './pages/Statistics';


function App() {

    return (
        <AuthProvider>
            <Router>

                <Routes>

                    <Route 
                        path="/" 
                        element={<Auth />} 
                    />

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />

                    <Route
                        path="/profile" 
                        element={<Profile />} />

                    <Route
                        path="/goals"
                        element={<Goals />}
                    />

                    <Route
                        path="/statistics"
                        element={<Statistics />}
                    />
                </Routes>

            </Router>
        </AuthProvider>
    );
}


export default App;