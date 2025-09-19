FROM golang:1.24-alpine

WORKDIR /app
COPY . .

RUN apk update && apk add curl
RUN go mod tidy
RUN curl -sSfL https://raw.githubusercontent.com/air-verse/air/master/install.sh | sh -s -- -b $(go env GOPATH)/bin
