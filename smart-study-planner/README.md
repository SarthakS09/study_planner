# Smart Study Planner

## Overview
The Smart Study Planner is a web application designed to help students create, view, and manage their study goals effectively. It features reminders and visual timelines to enhance the study experience and keep users organized. The application utilizes local storage to save tasks and track progress, ensuring that users can access their information anytime. It also supports optional browser notifications for urgent deadlines.

## Features
- Create and manage study goals with deadlines
- Visual timeline with status chips (Completed, Due Today, Overdue, X days remaining)
- Reminders list highlighting urgency (info, warning, urgent)
- Optional browser notifications for items due today or tomorrow
- Local storage functionality for saving tasks and progress
- Input validation and user feedback (error and success messages)
- Goal completion and deletion controls

## Project Structure
```
smart-study-planner
├── src
│   ├── index.html          # Main HTML document for the application
│   ├── styles
│   │   └── main.css       # Modern, responsive CSS styles for the application
│   ├── scripts
│   │   └── app.js         # Main JavaScript (all logic consolidated here)
│   └── assets
│       └── (deprecated)    # No active assets; timeline logic moved to app.js
└── README.md              # Documentation for the project
```

## Setup Instructions
1. Clone the repository to your local machine.
2. Open the `index.html` file in your web browser to view the application.
3. Ensure that JavaScript is enabled in your browser for full functionality.

Optional: When prompted, allow browser notifications to receive alerts for goals due today or tomorrow. You can change this permission later in your browser settings.

## Usage
- Use the form to create new study goals by entering the goal text and selecting a deadline.
- View, complete, or delete goals in the "Your Study Goals" section.
- Check the "Reminders" section for upcoming deadlines; urgent items will be highlighted and can trigger notifications.
- The "Study Timeline" section shows goals ordered by deadline with clear status indicators.
- All goals are saved in local storage and persist across sessions.

## Contributing
Contributions are welcome! If you have suggestions for improvements or new features, please feel free to submit a pull request.

## License
This project is open-source and available under the MIT License.