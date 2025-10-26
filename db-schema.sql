-- Enable foreign keys
PRAGMA foreign_keys = ON;

-- Create attractions table
CREATE TABLE IF NOT EXISTS attractions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  description TEXT,
  image TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create user table
CREATE TABLE IF NOT EXISTS user (
  id TEXT PRIMARY KEY,
  firstname TEXT NOT NULL,
  lastname TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create itinerary table
CREATE TABLE IF NOT EXISTS schedule (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  notes TEXT,
  planned_date DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES user(id) ON DELETE CASCADE
);

-- Create scheduled_attractions table
CREATE TABLE IF NOT EXISTS scheduled_attractions (
  scheduleId TEXT NOT NULL,
  attractionId TEXT NOT NULL,
  notes TEXT,
  planned_date DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (scheduleId, attractionId),
  FOREIGN KEY (scheduleId) REFERENCES schedule(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (attractionId) REFERENCES attractions(id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Sample seed data (attractions)
INSERT OR IGNORE INTO attractions (id, name, lat, lng, description, image) VALUES
('statue_liberty', 'Statue of Liberty', 40.6892, -74.0445, 'sample text', 'url'),
('central_park', 'Central Park', 40.7829, -73.9654, 'sample text', 'url'),
('times_square', 'Times Square', 40.7580, -73.9855, 'sample text', 'url'),
('met_museum', 'Metropolitan Museum of Art', 40.7794, -73.9632, 'sample text', 'url'),
('brooklyn_bridge', 'Brooklyn Bridge', 40.7061, -73.9969, 'sample text', 'url');

-- Sample users
INSERT INTO user (id, firstname, lastname, email, password) VALUES
('1', 'Stephen', 'Yang', 'stephen@gmail.com', 'my_password')
