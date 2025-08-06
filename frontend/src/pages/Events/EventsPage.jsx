import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, InputGroup } from 'react-bootstrap';
import { Search } from 'react-bootstrap-icons';
import axios from 'axios';
import EventCard from '../../components/Events/EventCard';
import EventFilters from '../../components/Events/EventFilters';
import './EventsPage.css';

const EventsPage = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: '',
        category: '',
        startDate: '',
        endDate: '',
        type: '',
        price: 'all'
    });

    useEffect(() => {
        fetchEvents();
    }, [filters]);

    const fetchEvents = async () => {
        try {
            const queryParams = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value) queryParams.append(key, value);
            });

            const response = await axios.get(
                `http://localhost:5000/api/events?${queryParams.toString()}`
            );
            setEvents(response.data.events);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching events:', error);
            setLoading(false);
        }
    };

    const handleFilterChange = (newFilters) => {
        setFilters(prev => ({ ...prev, ...newFilters }));
    };

    return (
        <Container className="py-4">
            <Row className="mb-4">
                <Col>
                    <h2>Upcoming Events</h2>
                </Col>
            </Row>

            <Row>
                <Col md={3}>
                    <EventFilters 
                        filters={filters} 
                        onFilterChange={handleFilterChange} 
                    />
                </Col>

                <Col md={9}>
                    <Card className="mb-4">
                        <Card.Body>
                            <InputGroup>
                                <InputGroup.Text>
                                    <Search />
                                </InputGroup.Text>
                                <Form.Control
                                    type="text"
                                    placeholder="Search events..."
                                    value={filters.search}
                                    onChange={(e) => handleFilterChange({ search: e.target.value })}
                                />
                            </InputGroup>
                        </Card.Body>
                    </Card>

                    {loading ? (
                        <div className="text-center">Loading...</div>
                    ) : (
                        <Row xs={1} md={2} lg={3} className="g-4">
                            {events.map(event => (
                                <Col key={event._id}>
                                    <EventCard event={event} />
                                </Col>
                            ))}
                        </Row>
                    )}

                    {!loading && events.length === 0 && (
                        <div className="text-center py-5">
                            <h4>No events found</h4>
                            <p>Try adjusting your filters or search criteria</p>
                        </div>
                    )}
                </Col>
            </Row>
        </Container>
    );
};

export default EventsPage; 