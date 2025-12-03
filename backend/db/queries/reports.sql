-- name: CreateReport :one
INSERT INTO reports (user_id, store_name, amount, location, receipt_url, report_date)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING *;

-- name: GetReportByID :one
SELECT * FROM reports
WHERE id = $1 AND user_id = $2 LIMIT 1;

-- name: GetAllReportsByUser :many
SELECT * FROM reports
WHERE user_id = $1
ORDER BY report_date DESC;

-- name: GetReportsByLocation :many
SELECT * FROM reports
WHERE user_id = $1 AND location = $2
ORDER BY report_date DESC;

-- name: GetReportsByMonth :many
SELECT * FROM reports
WHERE user_id = $1
AND EXTRACT(YEAR FROM report_date) = $2
AND EXTRACT(MONTH FROM report_date) = $3
ORDER BY report_date DESC;

-- name: GetReportsByLocationAndMonth :many
SELECT * FROM reports
WHERE user_id = $1
AND location = $2
AND EXTRACT(YEAR FROM report_date) = $3
AND EXTRACT(MONTH FROM report_date) = $4
ORDER BY report_date DESC;

-- name: UpdateReport :one
UPDATE reports
SET store_name = $2, amount = $3, location = $4, receipt_url = $5, report_date = $6, updated_at = NOW()
WHERE id = $1 AND user_id = $7
RETURNING *;

-- name: DeleteReport :exec
DELETE FROM reports
WHERE id = $1 AND user_id = $2;

-- name: GetReportStats :one
SELECT
    COUNT(*) as total_reports,
    COALESCE(SUM(amount), 0) as total_amount,
    COALESCE(AVG(amount), 0) as average_amount
FROM reports
WHERE user_id = $1;
