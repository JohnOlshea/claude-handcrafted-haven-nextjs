alter table reviews add column ip_hash text;
create index reviews_ip_recent on reviews (ip_hash, created_at);
