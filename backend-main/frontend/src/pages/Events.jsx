import { useState, useEffect } from 'react';
import { eventsAPI, studentAPI, clubsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Events.css';

const Events = () => {
    const { user, isAuthenticated } = useAuth();
    const [events, setEvents] = useState([]);
    const [clubs, setClubs] = useState([]);
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchData();
    }, [user]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [eventsRes, clubsRes] = await Promise.all([
                eventsAPI.getUpcomingEvents(),
                clubsAPI.getAllClubs()
            ]);
            setEvents(eventsRes.data);
            setClubs(clubsRes.data);

            if (isAuthenticated && user?.userId) {
                const regsRes = await studentAPI.getMyRegistrations(user.userId);
                setRegistrations(regsRes.data);
            }
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    const isRegistered = (eventId) => {
        return registrations.some(reg => reg.eventId === eventId);
    };

    const handleRegister = async (event) => {
        if (!isAuthenticated) {
            window.location.href = '/login';
            return;
        }

        try {
            const registration = { userId: user.userId, eventId: event.eventId };
            await studentAPI.registerForEvent(registration);

            if (event.registrationFormLink && event.registrationFormLink !== 'club_form_link') {
                window.open(event.registrationFormLink, '_blank');
            }

            setMessage({ type: 'success', text: `Successfully registered for "${event.eventName}"!` });
            fetchData();
        } catch (error) {
            const errorMsg = error.response?.data?.error || 'Registration failed';
            setMessage({ type: 'error', text: errorMsg });
        }
    };

    const goToDashboard = () => {
        if (user?.role === 'ADMIN') window.location.href = '/admin';
        else if (user?.role === 'FACULTY') window.location.href = '/faculty';
        else window.location.href = '/dashboard';
    };

    if (loading) {
        return (
            <div className="events-page">
                <div className="loading-container">
                    <div className="loader"></div>
                    <p>Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="events-page">
            {/* Header */}
            <header className="page-header card">
                <h1>🎯 InfoNest Events</h1>
                <div className="header-actions">
                    {isAuthenticated && (
                        <>
                            <span className="user-info">Hi, {user?.firstName}!</span>
                            <button className="btn btn-secondary" onClick={goToDashboard}>My Dashboard</button>
                        </>
                    )}
                </div>
            </header>

            {message.text && (
                <div className={`alert alert-${message.type}`}>
                    {message.text}
                    <button onClick={() => setMessage({ type: '', text: '' })}>×</button>
                </div>
            )}

            {/* Clubs Section */}
            <h2 className="section-title">🏢 Clubs</h2>
            <div className="clubs-grid">
                {clubs.length > 0 ? (
                    clubs.map(club => (
                        <div
                            key={club.clubId}
                            className="club-card"
                            onClick={() => window.location.href = `/clubs/${club.clubId}`}
                        >
                            <h3>{club.clubName}</h3>
                        </div>
                    ))
                ) : (
                    <div className="club-card"><p>No clubs found.</p></div>
                )}
            </div>

            {/* Events Section */}
            <h2 className="section-title">📅 Upcoming Events</h2>
            <div className="events-grid">
                {events.length > 0 ? (
                    events.map(event => (
                        <div key={event.eventId} className="event-card">
                            <div className="event-header">
                                <h3>{event.eventName}</h3>
                                <div className="club-name">{event.clubId}</div>
                            </div>
                            <div className="event-body">
                                <p>{event.description || 'No description available.'}</p>
                                <div className="event-meta">
                                    <span>📅 {event.eventDate || 'TBD'}</span>
                                    <span>⏰ {event.eventTime || 'TBD'}</span>
                                    <span>📍 {event.venueId || 'TBD'}</span>
                                </div>
                                {event.deadline && (
                                    <div className="event-meta">
                                        <span>⏳ Deadline: {event.deadline}</span>
                                    </div>
                                )}
                            </div>
                            <div className="event-footer">
                                {isRegistered(event.eventId) ? (
                                    <span className="status-badge status-applied">✓ Registered</span>
                                ) : (
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => handleRegister(event)}
                                    >
                                        Register Now →
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="event-card">
                        <div className="event-body"><p>No upcoming events.</p></div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Events;
