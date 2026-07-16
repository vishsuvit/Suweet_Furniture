-- Insert a test user for login
INSERT INTO users ("Login ID", "Password", "Full Name", "Role")
VALUES ('Suvit', '12345678', 'Suvit Admin', 'admin')
ON CONFLICT ("Login ID") DO NOTHING;
