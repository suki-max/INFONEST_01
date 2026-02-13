import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
    const { isAuthenticated } = useAuth();

    return (
        <div className="hero">
            <h1>
                🎯 <span className="highlight">Info</span>Nest
            </h1>
            <p className="hero-subtitle">
                Your one-stop platform for discovering and registering for campus events, club activities, and workshops.
            </p>

            <div className="btn-group">
                <Link to="/events" className="btn btn-primary">🔍 Browse Events</Link>
                {!isAuthenticated ? (
                    <>
                        <Link to="/login" className="btn btn-secondary">Sign In</Link>
                        <Link to="/signup" className="btn btn-secondary">Create Account</Link>
                    </>
                ) : (
                    <Link to="/dashboard" className="btn btn-secondary">My Dashboard</Link>
                )}
            </div>

            <div className="features">
                <div className="feature-card">
                    <h3>📅 Discover Events</h3>
                    <p>Explore upcoming events from all clubs and departments on campus.</p>
                </div>
                <div className="feature-card">
                    <h3>✨ Quick Registration</h3>
                    <p>Register for events with just one click. Track all your registrations.</p>
                </div>
                <div className="feature-card">
                    <h3>👥 Club Management</h3>
                    <p>Club officials can create and manage events, review applications.</p>
                </div>
            </div>
        </div>
    );
};

export default Home;
