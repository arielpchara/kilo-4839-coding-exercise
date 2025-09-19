package main

import (
	"encoding/csv"
	"fmt"
	"os"
)

type Review struct {
	CollegeUuid string `json:"collegeUuid"`
	ReviewText  string `json:"reviewText"`
}

type College struct {
	Uuid string `json:"uuid"`
	Name string `json:"name"`
	Url  string `json:"url"`
}

// ReviewsData holds the reviews data. You should modify this type.
type ReviewsData struct {
	Reviews  map[string][]Review `json:"reviews"`
	Colleges []College           `json:"colleges"`
}

func loadReviews() (*ReviewsData, error) {
	// TODO: Implement this function to load reviews from the CSV file
	// 1. Read the CSV file from data/niche_reviews.csv

	file, err := os.Open("data/niche_reviews.csv")
	if err != nil {
		fmt.Println("Error opening CSV file:", err)
		return nil, err
	}
	defer file.Close()

	reader := csv.NewReader(file)

	records, err := reader.ReadAll()
	if err != nil {
		fmt.Println("Error reading CSV file:", err)
		return nil, err
	}

	// 2. Parse the CSV data to extract college names and reviews
	uniqColleges := make(map[string]bool, 0)
	colleges := make([]College, 0)
	reviews := make(map[string][]Review, 0)
	for i, record := range records {
		if i == 0 {
			continue // Skip header row
		}
		uuid := record[0]
		name := record[1]
		url := record[2]
		text := record[3]
		group, ok := reviews[uuid]
		if !ok {
			group = make([]Review, 0)
			group = append(group, Review{
				CollegeUuid: uuid,
				ReviewText:  text,
			})
		} else {
			group = append(group, Review{
				CollegeUuid: uuid,
				ReviewText:  text,
			})
		}
		reviews[uuid] = group
		_, ok = uniqColleges[uuid]
		if !ok {
			uniqColleges[uuid] = true
			colleges = append(colleges, College{Name: name, Uuid: uuid, Url: url})
		}
	}

	// 3. Build and return a ReviewsData struct with the processed data
	return &ReviewsData{Reviews: reviews, Colleges: colleges}, nil
}

type ByCollegeName []College

func (a ByCollegeName) Len() int           { return len(a) }
func (a ByCollegeName) Swap(i, j int)      { a[i], a[j] = a[j], a[i] }
func (a ByCollegeName) Less(i, j int) bool { return a[i].Name < a[j].Name }
