import React from 'react';
import { Card, Badge } from 'react-bootstrap';
import { Calendar2, GeoAlt, Clock } from 'react-bootstrap-icons';
import { Link } from 'react-router-dom';
import './EventCard.css';

const EventCard = ({ event }) => {
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    return (
        <Card className="event-card h-100">
            <div className="event-image-container">
                <Card.Img 
                    variant="top" 
                    src={event.images?.[0]?.url || '/default-event.jpg'} 
                    className="event-image"
                />
                <Badge 
                    bg={event.type === 'virtual' ? 'info' : 'primary'} 
                    className="event-type-badge"
                >
                    {event.type}
                </Badge>
            </div>
            
            <Card.Body>
                <Card.Title className="event-title">
                    <Link to={`/events/${event._id}`} className="text-decoration-none">
                        {event.title}
                    </Link>
                </Card.Title>

                <div className="event-details">
                    <div className="detail-item">
                        <Calendar2 className="icon" />
                        {formatDate(event.date)}
                    </div>
                    
                    <div className="detail-item">
                        <Clock className="icon" />
                        {event.time}
                    </div>

                    {event.type !== 'virtual' && (
                        <div className="detail-item">
                            <GeoAlt className="icon" />
                            {event.location.city}, {event.location.country}
                        </div>
                    )}
                </div>

                <Card.Text className="event-description">
                    {event.description.substring(0, 100)}...
                </Card.Text>

                <div className="event-footer">
                    <Badge bg="secondary" className="category-badge">
                        {event.category}
                    </Badge>
                    <span className="price">
                        {event.ticketTiers?.[0]?.price 
                            ? `From $${event.ticketTiers[0].price}`
                            : 'Free'}
                    </span>
                </div>
            </Card.Body>
        </Card>
    );
};

export default EventCard; 