import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';

import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';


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

                </Routes>

            </Router>
        </AuthProvider>
    );
}


export default App;