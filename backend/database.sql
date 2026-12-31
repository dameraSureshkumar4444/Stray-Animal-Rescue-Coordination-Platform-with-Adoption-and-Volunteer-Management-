
DROP DATABASE IF EXISTS stray_animal_db;
CREATE DATABASE IF NOT EXISTS stray_animal_db;
USE stray_animal_db;


CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL, 
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    role ENUM('admin', 'adopter') DEFAULT 'adopter',
    is_approved TINYINT(1) DEFAULT 0, 
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS pets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age VARCHAR(50), 
    breed VARCHAR(100),
    gender ENUM('Male', 'Female', 'Unknown'),
    size ENUM('Small', 'Medium', 'Large'),
    vaccinated TINYINT(1) DEFAULT 0,
    location VARCHAR(255), 
    description TEXT,
    photo1 VARCHAR(255),
    photo2 VARCHAR(255),
    photo3 VARCHAR(255),
    status ENUM('available', 'reserved', 'adopted') DEFAULT 'available',
    added_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (added_by) REFERENCES users(id) ON DELETE SET NULL
);


CREATE TABLE IF NOT EXISTS adoption_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pet_id INT NOT NULL,
    adopter_id INT NOT NULL,
    message TEXT NOT NULL,
    sender_role ENUM('adopter', 'admin') NOT NULL,
    status ENUM('pending', 'accepted', 'revoked') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE,
    FOREIGN KEY (adopter_id) REFERENCES users(id) ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS support_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL, 
    message TEXT NOT NULL,
    sender_role ENUM('adopter', 'admin') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);


INSERT INTO users (username, password_hash, full_name, email, role, is_approved) 
VALUES ('admin', 'admin123', 'Head Administrator', 'admin@rescue.com', 'admin', 1);


INSERT INTO users (username, password_hash, full_name, email, role, is_approved) 
VALUES ('jane_doe', 'jane123', 'Jane Doe', 'jane@example.com', 'adopter', 1);


INSERT INTO pets (name, age, breed, gender, size, vaccinated, location, description, status) VALUES 
('Buddy', '2 Years', 'Golden Retriever', 'Male', 'Large', 1, 'Downtown Shelter', 'High energy, loves to play fetch.', 'available'),
('Luna', '5 Months', 'Husky', 'Female', 'Medium', 1, 'North Branch', 'Very vocal and active.', 'available');