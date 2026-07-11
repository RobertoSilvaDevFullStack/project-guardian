SELECT 'CREATE DATABASE guardian_shadow'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'guardian_shadow')\gexec
