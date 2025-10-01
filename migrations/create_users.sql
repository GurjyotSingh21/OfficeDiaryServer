CREATE TABLE
    users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role VARCHAR(20) DEFAULT 'employee' CHECK (
            role IN (
                'admin',
                'ceo',
                'general manager',
                'product manager',
                'hr',
                'team leader',
                'developer',
                'ui-ux designer'
            )
        ),
        department_id INT NULL,
        must_reset_password BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

CREATE INDEX idx_users_email ON users (email);