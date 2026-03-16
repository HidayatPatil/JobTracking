-- Add job_listings table for external job listings

CREATE TABLE IF NOT EXISTS job_listings (
    id SERIAL PRIMARY KEY,
    job_id VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    company VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    description TEXT,
    source VARCHAR(255),
    url TEXT,
    date_posted TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_job_listings_job_id ON job_listings(job_id);
CREATE INDEX IF NOT EXISTS idx_job_listings_date_posted ON job_listings(date_posted DESC);
