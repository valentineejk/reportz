package handlers

import (
	"database/sql"
	"fmt"
	"net/http"
	"path/filepath"
	"reportz-backend/config"
	"reportz-backend/db"
	"reportz-backend/utils"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type ReportHandler struct {
	queries       *db.Queries
	uploadService *utils.UploadService
	config        *config.Config
}

func NewReportHandler(queries *db.Queries, uploadService *utils.UploadService, config *config.Config) *ReportHandler {
	return &ReportHandler{
		queries:       queries,
		uploadService: uploadService,
		config:        config,
	}
}

type CreateReportRequest struct {
	StoreName  string  `form:"store_name" binding:"required"`
	Amount     float64 `form:"amount" binding:"required,gt=0"`
	Location   string  `form:"location" binding:"required"`
	ReportDate string  `form:"report_date"`
}

type UpdateReportRequest struct {
	StoreName  string  `form:"store_name"`
	Amount     float64 `form:"amount" binding:"omitempty,gt=0"`
	Location   string  `form:"location"`
	ReportDate string  `form:"report_date"`
}

func (h *ReportHandler) CreateReport(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var req CreateReportRequest
	if err := c.ShouldBind(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var receiptURL sql.NullString
	file, header, err := c.Request.FormFile("receipt")
	if err == nil {
		defer file.Close()

		ext := filepath.Ext(header.Filename)
		filename := fmt.Sprintf("%s%s", uuid.New().String(), ext)

		uploadedURL, err := h.uploadService.UploadReceipt(c.Request.Context(), file, filename)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to upload receipt"})
			return
		}
		receiptURL = sql.NullString{String: uploadedURL, Valid: true}
	}

	reportDate := time.Now()
	if req.ReportDate != "" {
		parsedDate, err := time.Parse("2006-01-02", req.ReportDate)
		if err == nil {
			reportDate = parsedDate
		}
	}

	report, err := h.queries.CreateReport(c.Request.Context(), db.CreateReportParams{
		UserID:     userID.(int32),
		StoreName:  req.StoreName,
		Amount:     fmt.Sprintf("%.2f", req.Amount),
		Location:   req.Location,
		ReceiptUrl: receiptURL,
		ReportDate: reportDate,
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create report"})
		return
	}

	c.JSON(http.StatusCreated, report)
}

func (h *ReportHandler) GetReport(c *gin.Context) {
	userID, _ := c.Get("user_id")
	reportID, err := strconv.ParseInt(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid report ID"})
		return
	}

	report, err := h.queries.GetReportByID(c.Request.Context(), db.GetReportByIDParams{
		ID:     int32(reportID),
		UserID: userID.(int32),
	})
	if err != nil {
		if err == sql.ErrNoRows {
			c.JSON(http.StatusNotFound, gin.H{"error": "Report not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch report"})
		return
	}

	c.JSON(http.StatusOK, report)
}

func (h *ReportHandler) GetAllReports(c *gin.Context) {
	userID, _ := c.Get("user_id")

	reports, err := h.queries.GetAllReportsByUser(c.Request.Context(), userID.(int32))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch reports"})
		return
	}

	c.JSON(http.StatusOK, reports)
}

func (h *ReportHandler) GetReportsByLocation(c *gin.Context) {
	userID, _ := c.Get("user_id")
	location := c.Query("location")

	if location == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Location parameter is required"})
		return
	}

	reports, err := h.queries.GetReportsByLocation(c.Request.Context(), db.GetReportsByLocationParams{
		UserID:   userID.(int32),
		Location: location,
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch reports"})
		return
	}

	c.JSON(http.StatusOK, reports)
}

func (h *ReportHandler) GetReportsByMonth(c *gin.Context) {
	userID, _ := c.Get("user_id")
	yearStr := c.Query("year")
	monthStr := c.Query("month")

	if yearStr == "" || monthStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Year and month parameters are required"})
		return
	}

	year, err := strconv.Atoi(yearStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid year"})
		return
	}

	month, err := strconv.Atoi(monthStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid month"})
		return
	}

	yearDate := time.Date(year, 1, 1, 0, 0, 0, 0, time.UTC)
	monthDate := time.Date(1, time.Month(month), 1, 0, 0, 0, 0, time.UTC)

	reports, err := h.queries.GetReportsByMonth(c.Request.Context(), db.GetReportsByMonthParams{
		UserID:       userID.(int32),
		ReportDate:   yearDate,
		ReportDate_2: monthDate,
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch reports"})
		return
	}

	c.JSON(http.StatusOK, reports)
}

func (h *ReportHandler) GetReportsByLocationAndMonth(c *gin.Context) {
	userID, _ := c.Get("user_id")
	location := c.Query("location")
	yearStr := c.Query("year")
	monthStr := c.Query("month")

	if location == "" || yearStr == "" || monthStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Location, year, and month parameters are required"})
		return
	}

	year, err := strconv.Atoi(yearStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid year"})
		return
	}

	month, err := strconv.Atoi(monthStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid month"})
		return
	}

	yearDate := time.Date(year, 1, 1, 0, 0, 0, 0, time.UTC)
	monthDate := time.Date(1, time.Month(month), 1, 0, 0, 0, 0, time.UTC)

	reports, err := h.queries.GetReportsByLocationAndMonth(c.Request.Context(), db.GetReportsByLocationAndMonthParams{
		UserID:       userID.(int32),
		Location:     location,
		ReportDate:   yearDate,
		ReportDate_2: monthDate,
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch reports"})
		return
	}

	c.JSON(http.StatusOK, reports)
}

func (h *ReportHandler) UpdateReport(c *gin.Context) {
	userID, _ := c.Get("user_id")
	reportID, err := strconv.ParseInt(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid report ID"})
		return
	}

	existingReport, err := h.queries.GetReportByID(c.Request.Context(), db.GetReportByIDParams{
		ID:     int32(reportID),
		UserID: userID.(int32),
	})
	if err != nil {
		if err == sql.ErrNoRows {
			c.JSON(http.StatusNotFound, gin.H{"error": "Report not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch report"})
		return
	}

	var req UpdateReportRequest
	if err := c.ShouldBind(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	storeName := existingReport.StoreName
	if req.StoreName != "" {
		storeName = req.StoreName
	}

	amount := existingReport.Amount
	if req.Amount > 0 {
		amount = fmt.Sprintf("%.2f", req.Amount)
	}

	location := existingReport.Location
	if req.Location != "" {
		location = req.Location
	}

	reportDate := existingReport.ReportDate
	if req.ReportDate != "" {
		parsedDate, err := time.Parse("2006-01-02", req.ReportDate)
		if err == nil {
			reportDate = parsedDate
		}
	}

	receiptURL := existingReport.ReceiptUrl
	file, header, err := c.Request.FormFile("receipt")
	if err == nil {
		defer file.Close()

		ext := filepath.Ext(header.Filename)
		filename := fmt.Sprintf("%s%s", uuid.New().String(), ext)

		uploadedURL, err := h.uploadService.UploadReceipt(c.Request.Context(), file, filename)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to upload receipt"})
			return
		}
		receiptURL = sql.NullString{String: uploadedURL, Valid: true}
	}

	report, err := h.queries.UpdateReport(c.Request.Context(), db.UpdateReportParams{
		ID:         int32(reportID),
		StoreName:  storeName,
		Amount:     amount,
		Location:   location,
		ReceiptUrl: receiptURL,
		ReportDate: reportDate,
		UserID:     userID.(int32),
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update report"})
		return
	}

	c.JSON(http.StatusOK, report)
}

func (h *ReportHandler) DeleteReport(c *gin.Context) {
	userID, _ := c.Get("user_id")
	reportID, err := strconv.ParseInt(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid report ID"})
		return
	}

	err = h.queries.DeleteReport(c.Request.Context(), db.DeleteReportParams{
		ID:     int32(reportID),
		UserID: userID.(int32),
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete report"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Report deleted successfully"})
}

func (h *ReportHandler) GetReportStats(c *gin.Context) {
	userID, _ := c.Get("user_id")

	stats, err := h.queries.GetReportStats(c.Request.Context(), userID.(int32))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch stats"})
		return
	}

	c.JSON(http.StatusOK, stats)
}
