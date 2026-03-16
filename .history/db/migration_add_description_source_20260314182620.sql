-- Migration: Add description and source fields to applications table
-- Run this if you already have an existing database

ALTER TABLE applications
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS source VARCHAR(100);
