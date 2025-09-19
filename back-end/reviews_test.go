package main

import (
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestLoadReviews(t *testing.T) {
	data, err := loadReviews()

	assert.NoError(t, err, "Expected no error loading reviews")
	assert.NotNil(t, data, "Expected non-nil data")

	t.Run("Reviews", func(t *testing.T) {
		assert.Greater(t, len(data.Reviews), 0, "Expected at least one review group")
		key := "515965b4-7557-44dd-a0b9-8832d2e143ee"
		assert.Greater(t, len(data.Reviews[key]), 0, "Expected at least one review in the first group")
		assert.Len(t, data.Reviews[key][0].CollegeUuid, 36, "Expected first review to have correct Uuid")
		assert.Regexp(t, "^I am a dental student and feel like because the", data.Reviews[key][0].ReviewText, "Expected first review to have correct text")
	})

	t.Run("Colleges", func(t *testing.T) {
		assert.Greater(t, len(data.Colleges), 0, "Expected at least one college")
		assert.Equal(t, "A.T. Still University of Health Sciences", data.Colleges[0].Name, "Expected first college to have correct Name")
		assert.Equal(t, "515965b4-7557-44dd-a0b9-8832d2e143ee", data.Colleges[0].Uuid, "Expected first college to have correct Uuid")
	})
}
