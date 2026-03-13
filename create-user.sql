-- Create new user with known password
CREATE USER IF NOT EXISTS 'appuser'@'localhost' IDENTIFIED BY 'App@123456';
GRANT ALL PRIVILEGES ON aai_coaching.* TO 'appuser'@'localhost';
FLUSH PRIVILEGES;
