package main

import (
	"database/sql"
	"log"
	"reportz-backend/config"
	"reportz-backend/db"
	"reportz-backend/handlers"
	"reportz-backend/middleware"
	"reportz-backend/utils"

	"github.com/gin-gonic/gin"
	_ "github.com/lib/pq"
)

func main() {
	cfg := config.LoadConfig()

	dbConn, err := sql.Open("postgres", cfg.DatabaseURL)
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}
	defer dbConn.Close()

	if err := dbConn.Ping(); err != nil {
		log.Fatal("Failed to ping database:", err)
	}

	log.Println("Successfully connected to database")

	queries := db.New(dbConn)

	uploadService, err := utils.NewUploadService(cfg)
	if err != nil {
		log.Println("Warning: Upload service not configured:", err)
		log.Println("File uploads will not be available. Set Cloudinary credentials to enable uploads.")
	}

	authHandler := handlers.NewAuthHandler(queries, cfg)
	reportHandler := handlers.NewReportHandler(queries, uploadService, cfg)

	r := gin.Default()

	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE, PATCH")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	})

	api := r.Group("/api")
	{
		auth := api.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
			auth.GET("/profile", middleware.AuthMiddleware(cfg), authHandler.GetProfile)
		}

		reports := api.Group("/reports")
		reports.Use(middleware.AuthMiddleware(cfg))
		{
			reports.POST("", reportHandler.CreateReport)
			reports.GET("", reportHandler.GetAllReports)
			reports.GET("/stats", reportHandler.GetReportStats)
			reports.GET("/by-location", reportHandler.GetReportsByLocation)
			reports.GET("/by-month", reportHandler.GetReportsByMonth)
			reports.GET("/by-location-month", reportHandler.GetReportsByLocationAndMonth)
			reports.GET("/:id", reportHandler.GetReport)
			reports.PUT("/:id", reportHandler.UpdateReport)
			reports.DELETE("/:id", reportHandler.DeleteReport)
		}
	}

	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status": "healthy",
		})
	})

	log.Printf("Server starting on port %s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
