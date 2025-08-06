# Event Planner

A comprehensive event planning application that helps users organize and manage events efficiently.

## Features

- **Event Creation & Management**: Create, edit, and delete events with detailed information
- **User Authentication**: Secure login and registration system
- **Dashboard**: Overview of upcoming and past events
- **Event Details**: Comprehensive event information including date, time, location, and description
- **Responsive Design**: Works seamlessly across desktop and mobile devices

## Technologies Used

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB/MySQL (depending on implementation)
- **Authentication**: JWT tokens
- **Styling**: CSS3 with modern layouts

## Project Structure

```
event-planner/
├── public/
│   ├── css/
│   ├── js/
│   └── images/
├── views/
├── routes/
├── models/
├── config/
├── package.json
└── README.md
```

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd event-planner
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   - Copy `.env.example` to `.env`
   - Configure database connection
   - Set JWT secret

4. Start the application:
   ```bash
   npm start
   ```

5. Open your browser and navigate to `http://localhost:3000`

## Usage

1. **Register/Login**: Create an account or log in with existing credentials
2. **Create Events**: Click "Create Event" to add new events
3. **Manage Events**: View, edit, or delete your events from the dashboard
4. **Event Details**: Click on any event to view complete details

## API Endpoints

- `GET /api/events` - Get all events
- `POST /api/events` - Create new event
- `GET /api/events/:id` - Get specific event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m "Add feature"`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Contact

For questions or support, please contact [your-email@example.com]
