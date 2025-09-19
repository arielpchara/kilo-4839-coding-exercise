package main

import (
	"encoding/json"
	"net/http"
	"sort"
	"strings"
)

// Server represents the HTTP server for our application
type Server struct {
	Router      *http.ServeMux
	ReviewsData *ReviewsData
}

// NewServer creates a new HTTP server with the given reviews data
func NewServer(reviewsData *ReviewsData) *Server {
	server := &Server{
		Router:      http.NewServeMux(),
		ReviewsData: reviewsData,
	}

	data, err := loadReviews()
	if err != nil {
		server.ReviewsData = &ReviewsData{Reviews: map[string][]Review{}}
	}

	server.ReviewsData = data

	// Register routes
	server.Router.HandleFunc("/autocomplete", server.handleAutocomplete)
	server.Router.HandleFunc("/reviews", server.handleGetReviews)

	return server
}

// handleAutocomplete handles the autocomplete endpoint
func (s *Server) handleAutocomplete(w http.ResponseWriter, r *http.Request) {
	// Set response headers
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Access-Control-Allow-Origin", "*")

	// TODO: Implement the autocomplete functionality
	// This should search through the colleges in ReviewsData
	// and return matches based on the query string

	query := r.URL.Query().Get("q")
	matches := []College{}
	for _, college := range s.ReviewsData.Colleges {
		if strings.HasPrefix(strings.ToLower(college.Name), strings.ToLower(query)) {
			matches = append(matches, college)
		}
	}

	sort.Sort(ByCollegeName(matches))

	response, err := json.Marshal(matches)
	if err != nil {
		w.Write([]byte(`[]`))
		return
	}

	// Write a simple 200 OK with empty JSON response for now
	w.Write(response)
}

// handleGetReviews handles the reviews endpoint
func (s *Server) handleGetReviews(w http.ResponseWriter, r *http.Request) {
	// Set response headers
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Access-Control-Allow-Origin", "*")

	// TODO: Implement the reviews endpoint
	// This should retrieve reviews for a specific college
	// and return them in the response

	collegeUuid := r.URL.Query().Get("college")

	if collegeUuid == "" {
		w.Write([]byte(`[]`))
		return
	}

	reviews, ok := s.ReviewsData.Reviews[collegeUuid]

	if !ok {
		w.Write([]byte(`[]`))
		return
	}

	response, err := json.Marshal(reviews)
	if err != nil {
		w.Write([]byte(`[]`))
		return
	}

	// Write a simple 200 OK with empty JSON response for now
	w.Write(response)
}
