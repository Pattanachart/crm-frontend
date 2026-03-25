# Build stage
# 🔥 ระบุเวอร์ชันให้ชัดเจนตาม go.mod เพื่อป้องกันการดึงเวอร์ชันที่มีช่องโหว่มา Build
FROM golang:1.25.8-alpine AS builder

# ติดตั้ง git หลีกเลี่ยงปัญหา pull dependency
RUN apk add --no-cache git

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

# Build binary โดยเพิ่ม -ldflags="-s -w" เพื่อลดขนาดไฟล์และป้องกันการทำ Reverse Engineering เบื้องต้น
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /app/bin/api ./cmd/api/main.go

# Final stage
FROM alpine:3.19

# 🔥 สร้าง User ใหม่เพื่อรันแอป (ห้ามใช้ root รันใน Production เด็ดขาด!)
RUN adduser -D -u 10001 crmuser

WORKDIR /app

RUN apk add --no-cache wget

COPY --from=builder /app/bin/api .

# เปลี่ยนเจ้าของไฟล์เป็น User ที่เราสร้าง
RUN chown crmuser:crmuser /app/bin/api

# ใช้ User ที่สร้างขึ้นแทน root
USER crmuser

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s \
  CMD ["wget", "--spider", "-q", "http://localhost:8080/api/v1/health"] || exit 1

EXPOSE 8080

CMD ["./api"]
