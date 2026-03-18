# Build stage
FROM golang:1.25-alpine AS builder

WORKDIR /app

# Copy go mod and sum files
COPY go.mod go.sum ./

# Download dependencies
RUN go mod download

# Copy source code
COPY . .

# Build the application
RUN CGO_ENABLED=0 GOOS=linux go build -o /app/bin/api ./cmd/api/main.go

# Final stage
FROM alpine:latest

WORKDIR /app

# ติดตั้ง wget สำหรับ HEALTHCHECK
RUN apk add --no-cache wget

# Copy the binary from builder
COPY --from=builder /app/bin/api .

# เพิ่ม HEALTHCHECK ตามคำแนะนำ (safer exec form)
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s \
  CMD ["wget", "--spider", "-q", "http://localhost:8080/api/v1/health"]

# Expose port
EXPOSE 8080

# Command to run the executable
CMD ["./api"]
