import React from 'react';
import { Card, Form } from 'react-bootstrap';
import './EventFilters.css';

const EventFilters = ({ filters, onFilterChange }) => {
    const categories = [
        'All',
        'Conference',
        'Workshop',
        'Seminar',
        'Concert',
        'Exhibition',
        'Sports',
        'Social',
        'Other'
    ];

    const eventTypes = [
        'All',
        'in-person',
        'virtual',
        'hybrid'
    ];

    const priceRanges = [
        { value: 'all', label: 'All Prices' },
        { value: 'free', label: 'Free' },
        { value: 'paid', label: 'Paid' },
        { value: 'under50', label: 'Under $50' },
        { value: '50to100', label: '$50 - $100' },
        { value: 'over100', label: 'Over $100' }
    ];

    return (
        <Card className="filters-card">
            <Card.Body>
                <h5 className="mb-3">Filters</h5>

                <Form.Group className="mb-3">
                    <Form.Label>Category</Form.Label>
                    <Form.Select
                        value={filters.category}
                        onChange={(e) => onFilterChange({ category: e.target.value })}
                    >
                        {categories.map(category => (
                            <option key={category} value={category === 'All' ? '' : category}>
                                {category}
                            </option>
                        ))}
                    </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>Event Type</Form.Label>
                    <Form.Select
                        value={filters.type}
                        onChange={(e) => onFilterChange({ type: e.target.value })}
                    >
                        {eventTypes.map(type => (
                            <option key={type} value={type === 'All' ? '' : type}>
                                {type.charAt(0).toUpperCase() + type.slice(1)}
                            </option>
                        ))}
                    </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>Date Range</Form.Label>
                    <Form.Control
                        type="date"
                        className="mb-2"
                        value={filters.startDate}
                        onChange={(e) => onFilterChange({ startDate: e.target.value })}
                        placeholder="Start Date"
                    />
                    <Form.Control
                        type="date"
                        value={filters.endDate}
                        onChange={(e) => onFilterChange({ endDate: e.target.value })}
                        placeholder="End Date"
                    />
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>Price Range</Form.Label>
                    <Form.Select
                        value={filters.price}
                        onChange={(e) => onFilterChange({ price: e.target.value })}
                    >
                        {priceRanges.map(range => (
                            <option key={range.value} value={range.value}>
                                {range.label}
                            </option>
                        ))}
                    </Form.Select>
                </Form.Group>
            </Card.Body>
        </Card>
    );
};

export default EventFilters; 