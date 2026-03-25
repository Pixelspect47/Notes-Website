# Notes Website

A simple full-stack web application for creating, viewing, and managing notes.

## Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (with fallback to an in-memory database if a local instance isn't detected)

## Project Structure
- `/frontend`: Contains the static client-side files (`index.html`, `style.css`, `app.js`).
- `/backend`: Contains the Express server, Mongoose models, and API routes.

## Prerequisites
- [Node.js](https://nodejs.org/) (v14 or higher recommended)
- Optional: A local or remote MongoDB instance. If no connection is found, the backend will gracefully start an in-memory MongoDB server for quick testing.

## Getting Started

### 1. Setup and Run the Backend

Open your terminal, navigate to the `backend` directory, install the necessary dependencies, and start the server:

```bash
# Navigate to the backend directory
cd backend

# Install dependencies
npm install

# Start the Node.js server
npm start
```


### 2. Run the Frontend

The frontend is built using standard static web files. You do not need to compile or build anything. You can run it via either of the following methods:

**Method 1 (Simple):**
Navigate into the `frontend` directory and simply double-click the `index.html` file to open it in your default web browser.

**Method 2 (Recommended for Development):**
If you are using Visual Studio Code, you can install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension. Right-click on `frontend/index.html` and select **"Open with Live Server"**.

## API Endpoints

The backend exposes the following RESTful API endpoints at `http://localhost:5000`:
- `GET /api/notes` - Retrieves all notes.
- `POST /api/notes` - Creates a new note.
- `PUT /api/notes/:id` - Updates a note by ID.
- `DELETE /api/notes/:id` - Deletes a note by ID.

## License
ISC
